import { randomBytes } from 'node:crypto';
import { connectToDatabase } from '@/lib/db';
import { PartnershipOrder, type PartnershipOrderDoc } from '@/models/PartnershipOrder';
import {
  FOUNDING,
  priceFor,
  milestonePlan,
  supportsMilestones,
  type Partnership,
} from '@/lib/partnerships';

export type BillingPlan = 'upfront' | 'milestones';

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

export type CreatedPartnershipOrder = {
  reference: string;
  /** Full contract total, in cents. */
  amount: number;
  /** Amount to charge at this checkout (first installment, or the full total). */
  chargeNow: number;
  foundingApplied: boolean;
  /** The plan actually applied — 'milestones' only when the price qualifies. */
  plan: BillingPlan;
  installments: { index: number; label: string; dueLabel: string; amount: number }[];
};

/**
 * Create a pending partnership order. The price is decided here from the server
 * list and the live founding state — never from the client. A requested
 * `plan: 'milestones'` is honoured only when the charged price qualifies
 * (`supportsMilestones`); otherwise it quietly falls back to a single upfront
 * installment. Either way the order stores an installment schedule, so paying
 * in full is just a one-installment plan. Retries on the vanishingly unlikely
 * reference collision rather than failing the buyer.
 */
export async function createPartnershipOrder(
  pkg: Partnership,
  buyer: { userId?: string | null; email?: string },
  requestedPlan: BillingPlan = 'upfront',
): Promise<CreatedPartnershipOrder> {
  await connectToDatabase();
  const founding = await foundingActive();
  const amount = priceFor(pkg, founding);
  const foundingApplied = founding && pkg.foundingAmount != null;

  // Eligibility follows the package's list price ("$499+ packages" in the
  // program terms); the installments then split whatever is actually charged
  // (the founding price when it applies).
  const useMilestones = requestedPlan === 'milestones' && supportsMilestones(pkg.amount);
  const plan: BillingPlan = useMilestones ? 'milestones' : 'upfront';
  const installments = useMilestones
    ? milestonePlan(amount)
    : [{ index: 0, label: 'Full payment', dueLabel: 'Due today', amount }];
  const chargeNow = installments[0].amount;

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
        billing: {
          plan,
          installments: installments.map((i) => ({ ...i, status: 'pending' })),
        },
      });
      return { reference, amount, chargeNow, foundingApplied, plan, installments };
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

/**
 * Settle the next installment on an order. Called only from the verified Stripe
 * webhook. Marks the first still-pending installment paid; the order becomes
 * 'paid' when every installment is settled, otherwise 'active'. An upfront order
 * has a single installment, so it goes straight to 'paid'. Idempotent: a repeat
 * delivery of the same Stripe session is a no-op.
 */
export async function markPartnershipPaid(reference: string, sessionId: string): Promise<void> {
  await connectToDatabase();
  const doc = await PartnershipOrder.findOne({ reference }).exec();
  if (!doc) return;

  const installments = doc.billing?.installments ?? [];
  // Idempotency: this checkout session already settled an installment.
  if (installments.some((i) => i.stripeSessionId === sessionId && i.status === 'paid')) return;

  const now = new Date();
  const next = installments.find((i) => i.status === 'pending');
  if (next) {
    next.status = 'paid';
    next.stripeSessionId = sessionId;
    next.paidAt = now;
  }

  const allPaid = installments.length > 0 && installments.every((i) => i.status === 'paid');
  doc.status = allPaid ? 'paid' : 'active';
  if (doc.payment) {
    doc.payment.stripeSessionId = sessionId;
    if (allPaid) doc.payment.paidAt = now;
  }

  await doc.save();
}

export type PartnershipLookup = {
  reference: string;
  packageName: string;
  status: PartnershipOrderDoc['status'];
  amount: number;
  currency: string;
  plan: BillingPlan;
  installments: { label: string; dueLabel: string; amount: number; status: 'pending' | 'paid' }[];
};

/** Public lookup by reference. Non-sensitive fields only. */
export async function getPartnershipByReference(reference: string): Promise<PartnershipLookup | null> {
  await connectToDatabase();
  const doc = await PartnershipOrder.findOne({ reference }).lean().exec();
  if (!doc) return null;
  const installments = (doc.billing?.installments ?? []) as Array<{
    label: string;
    dueLabel: string;
    amount: number;
    status: 'pending' | 'paid';
  }>;
  return {
    reference: doc.reference,
    packageName: doc.packageName,
    status: doc.status,
    amount: doc.payment?.amount ?? 0,
    currency: doc.payment?.currency ?? 'usd',
    plan: (doc.billing?.plan as BillingPlan) ?? 'upfront',
    installments: installments.map((i) => ({
      label: i.label,
      dueLabel: i.dueLabel,
      amount: i.amount,
      status: i.status,
    })),
  };
}
