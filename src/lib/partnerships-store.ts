import { randomBytes } from 'node:crypto';
import { connectToDatabase } from '@/lib/db';
import { PartnershipOrder, type PartnershipOrderDoc } from '@/models/PartnershipOrder';
import { FOUNDING, priceFor, type Partnership } from '@/lib/partnerships';

/** A readable, collision-resistant reference, e.g. "BP-7F3K9Q" (brand partnership). */
function newReference(): string {
  const alphabet = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // no 0/O/1/I
  const bytes = randomBytes(6);
  let out = '';
  for (let i = 0; i < 6; i += 1) out += alphabet[bytes[i] % alphabet.length];
  return `BP-${out}`;
}

/**
 * How many founding-priced orders have been paid. Used to enforce the promo cap
 * at checkout so the founding price can never be claimed past the limit.
 */
export async function paidFoundingCount(): Promise<number> {
  await connectToDatabase();
  return PartnershipOrder.countDocuments({ status: 'paid', foundingApplied: true }).exec();
}

/** Whether the founding promo still applies right now (active and under cap). */
export async function foundingActive(): Promise<boolean> {
  if (!FOUNDING.active) return false;
  return (await paidFoundingCount()) < FOUNDING.cap;
}

export type CreatedPartnershipOrder = { reference: string; amount: number; foundingApplied: boolean };

/**
 * Create a pending partnership order. The price is decided here from the server
 * list and the live founding state — never from the client. Retries on the
 * vanishingly unlikely reference collision rather than failing the buyer.
 */
export async function createPartnershipOrder(
  pkg: Partnership,
  buyer: { userId?: string | null; email?: string },
): Promise<CreatedPartnershipOrder> {
  await connectToDatabase();
  const founding = await foundingActive();
  const amount = priceFor(pkg, founding);
  const foundingApplied = founding && pkg.foundingAmount != null;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const reference = newReference();
    try {
      await PartnershipOrder.create({
        reference,
        packageId: pkg.id,
        packageName: pkg.name,
        tier: pkg.id,
        userId: buyer.userId ?? null,
        email: buyer.email ?? '',
        foundingApplied,
        designs: pkg.designs,
        samples: pkg.samples,
        status: 'pending_payment',
        payment: { provider: 'stripe', amount, currency: 'usd' },
      });
      return { reference, amount, foundingApplied };
    } catch (err: unknown) {
      if (typeof err === 'object' && err && (err as { code?: number }).code === 11000) continue;
      throw err;
    }
  }
  throw new Error('Could not allocate a partnership reference. Please try again.');
}

/** Record the Stripe Checkout session id against an order. */
export async function attachPartnershipSession(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await PartnershipOrder.updateOne(
    { reference },
    { $set: { 'payment.stripeSessionId': sessionId } },
  ).exec();
}

/** Mark an order paid. Called only from the verified Stripe webhook. */
export async function markPartnershipPaid(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  await PartnershipOrder.updateOne(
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

export type PartnershipLookup = {
  reference: string;
  packageName: string;
  status: PartnershipOrderDoc['status'];
  amount: number;
  currency: string;
};

/** Public lookup by reference. Non-sensitive fields only. */
export async function getPartnershipByReference(reference: string): Promise<PartnershipLookup | null> {
  await connectToDatabase();
  const doc = await PartnershipOrder.findOne({ reference }).lean().exec();
  if (!doc) return null;
  return {
    reference: doc.reference,
    packageName: doc.packageName,
    status: doc.status,
    amount: doc.payment?.amount ?? 0,
    currency: doc.payment?.currency ?? 'usd',
  };
}
