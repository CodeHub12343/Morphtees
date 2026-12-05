import { randomBytes } from 'node:crypto';
import { connectToDatabase } from '@/lib/db';
import { Purchase, type PurchaseDoc } from '@/models/Purchase';
import type { Plan } from '@/lib/plans';

/** A readable, collision-resistant reference, e.g. "DS-7F3K9Q" (design services). */
function newReference(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const bytes = randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return `DS-${out}`;
}

export type CreatedPurchase = { reference: string; amount: number };

/**
 * Create a pending purchase for a plan. Retries once on the vanishingly
 * unlikely reference collision rather than failing the buyer.
 */
export async function createPurchase(
  plan: Plan,
  buyer: { userId?: string | null; email?: string },
): Promise<CreatedPurchase> {
  await connectToDatabase();

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const reference = newReference();
    try {
      await Purchase.create({
        reference,
        planId: plan.id,
        planName: plan.name,
        kind: plan.kind,
        userId: buyer.userId ?? null,
        email: buyer.email ?? '',
        status: 'pending_payment',
        payment: { provider: 'stripe', amount: plan.amount, currency: 'usd' },
      });
      return { reference, amount: plan.amount };
    } catch (err: unknown) {
      if (typeof err === 'object' && err && (err as { code?: number }).code === 11000) continue;
      throw err;
    }
  }
  throw new Error('Could not allocate a purchase reference. Please try again.');
}

/** Record the Stripe Checkout session id against a purchase. */
export async function attachPurchaseSession(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await Purchase.updateOne(
    { reference },
    { $set: { 'payment.stripeSessionId': sessionId } },
  ).exec();
}

/** Mark a purchase paid. Called only from the verified Stripe webhook. */
export async function markPurchasePaid(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await Purchase.updateOne(
    { reference },
    {
      $set: {
        status: 'paid',
        'payment.status': 'paid',
        'payment.stripeSessionId': sessionId,
        'payment.paidAt': new Date(),
      },
    },
  ).exec();
}

export type PurchaseLookup = {
  reference: string;
  planName: string;
  status: PurchaseDoc['status'];
  amount: number;
  currency: string;
};

/** Public lookup by reference. Non-sensitive fields only. */
export async function getPurchaseByReference(reference: string): Promise<PurchaseLookup | null> {
  await connectToDatabase();
  const doc = await Purchase.findOne({ reference }).lean().exec();
  if (!doc) return null;
  return {
    reference: doc.reference,
    planName: doc.planName,
    status: doc.status,
    amount: doc.payment?.amount ?? 0,
    currency: doc.payment?.currency ?? 'usd',
  };
}
