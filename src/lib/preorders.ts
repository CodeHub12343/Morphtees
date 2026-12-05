import { randomBytes } from 'node:crypto';
import { connectToDatabase } from '@/lib/db';
import { PreOrder, type PreOrderDoc } from '@/models/PreOrder';
import type { PreOrderInput } from '@/lib/validation/preorder';

/** Round to cents so floating-point sums never leak into a stored total. */
const money = (n: number) => Math.round(n * 100) / 100;

/** A readable, collision-resistant order reference, e.g. "MT-7F3K9Q". */
function newReference(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const bytes = randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return `MT-${out}`;
}

export type PreOrderTotals = {
  currency: 'USD';
  units: number;
  itemsTotal: number;
  addonsTotal: number;
  subtotal: number;
  note: string;
};

/** Recompute every total from the submitted quantities — never trust the client's. */
export function computeTotals(lines: PreOrderInput['lines']): PreOrderTotals {
  let units = 0;
  let itemsTotal = 0;
  let addonsTotal = 0;
  for (const l of lines) {
    units += l.quantity;
    itemsTotal += l.unit * l.quantity;
    addonsTotal += l.addon * l.quantity;
  }
  return {
    currency: 'USD',
    units,
    itemsTotal: money(itemsTotal),
    addonsTotal: money(addonsTotal),
    subtotal: money(itemsTotal + addonsTotal),
    note: 'Proposed retail pricing. Shipping, tax and final total confirmed by email.',
  };
}

export type CreatedPreOrder = {
  reference: string;
  status: PreOrderDoc['status'];
  pricing: PreOrderTotals;
};

/**
 * Persist a validated pre-order and return its reference. Retries once on the
 * astronomically unlikely reference collision rather than failing the customer.
 */
export async function createPreOrder(
  input: PreOrderInput,
  userId?: string | null,
): Promise<CreatedPreOrder> {
  await connectToDatabase();

  const pricing = computeTotals(input.lines);
  const lines = input.lines.map((l) => ({
    ...l,
    lineTotal: money((l.unit + l.addon) * l.quantity),
  }));

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const reference = newReference();
    try {
      const doc = await PreOrder.create({
        reference,
        userId: userId ?? null,
        status: 'pending_confirmation',
        lines,
        contact: input.contact,
        shipping: input.shipping ?? {},
        pricing,
        acknowledged: input.acknowledged,
        hasPreorderItems: true,
      });
      return { reference: doc.reference, status: doc.status, pricing };
    } catch (err: unknown) {
      // duplicate key on reference → try a new one
      if (typeof err === 'object' && err && (err as { code?: number }).code === 11000) continue;
      throw err;
    }
  }
  throw new Error('Could not allocate an order reference. Please try again.');
}

/** Record the Stripe Checkout session + amount (cents) charged against an order. */
export async function attachPreOrderSession(
  reference: string,
  sessionId: string,
  amountCents: number,
): Promise<void> {
  await connectToDatabase();
  await PreOrder.updateOne(
    { reference },
    { $set: { 'payment.stripeSessionId': sessionId, 'payment.amount': amountCents } },
  ).exec();
}

/** Mark a pre-order's payment received. Called only from the verified Stripe webhook. */
export async function markPreOrderPaid(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await PreOrder.updateOne(
    { reference },
    {
      $set: {
        'payment.status': 'paid',
        'payment.stripeSessionId': sessionId,
        'payment.paidAt': new Date(),
      },
    },
  ).exec();
}

export type PreOrderLookup = {
  reference: string;
  status: PreOrderDoc['status'];
  units: number;
  subtotal: number;
  currency: string;
  placedAt: string | null;
};

/** Public lookup for an order reference. Returns only non-sensitive fields. */
export async function getPreOrderByReference(reference: string): Promise<PreOrderLookup | null> {
  await connectToDatabase();
  const doc = await PreOrder.findOne({ reference }).lean().exec();
  if (!doc) return null;
  const pricing = doc.pricing ?? { units: 0, subtotal: 0, currency: 'USD' };
  return {
    reference: doc.reference,
    status: doc.status,
    units: pricing.units ?? 0,
    subtotal: pricing.subtotal ?? 0,
    currency: pricing.currency ?? 'USD',
    placedAt: (doc as { createdAt?: Date }).createdAt?.toISOString() ?? null,
  };
}
