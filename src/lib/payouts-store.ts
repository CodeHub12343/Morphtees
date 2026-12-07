import { connectToDatabase } from '@/lib/db';
import { generateReference, isDuplicateKeyError } from '@/lib/reference';
import { Payout } from '@/models/Payout';
import { lifetimeCommissionCents } from '@/lib/creator-orders';
import { CreatorProfile } from '@/models/CreatorProfile';
import {
  PAYOUT_MIN_CENTS,
  EMPTY_BALANCE,
  type CreatorBalance,
  type PayoutView,
  type PayoutStatus,
} from '@/lib/payouts';

/**
 * Server-only payout operations.
 *
 * Phase 4 is compute-and-display: `requestPayout` records a withdrawal against a
 * real, derived balance, but the actual transfer is left for a later phase. The
 * balance is authoritative — lifetime commission from paid sales, minus anything
 * already paid out or sitting in an open request — so a creator can never request
 * more than they have earned, and double requests are blocked.
 */

const iso = (d: unknown) => (d instanceof Date ? d.toISOString() : null);

/** Totals of payout amounts grouped by status, in cents. */
async function payoutTotals(creatorId: string): Promise<Record<string, number>> {
  const rows = await Payout.aggregate<{ _id: string; total: number }>([
    { $match: { creatorId } },
    { $group: { _id: '$status', total: { $sum: '$amount' } } },
  ]).exec();
  const out: Record<string, number> = {};
  for (const r of rows) out[r._id] = r.total;
  return out;
}

/** The creator's withdrawable balance, derived from sales and prior payouts. */
export async function getCreatorBalance(creatorId: string): Promise<CreatorBalance> {
  await connectToDatabase();
  const [lifetimeCents, totals] = await Promise.all([
    lifetimeCommissionCents(creatorId),
    payoutTotals(creatorId),
  ]);

  const paidOutCents = totals.paid ?? 0;
  const pendingCents = (totals.requested ?? 0) + (totals.approved ?? 0);
  const availableCents = Math.max(0, lifetimeCents - paidOutCents - pendingCents);

  return {
    lifetimeCents,
    paidOutCents,
    pendingCents,
    availableCents,
    canRequest: availableCents >= PAYOUT_MIN_CENTS,
  };
}

/** Every payout for the creator, newest first. */
export async function listPayouts(creatorId: string, limit = 50): Promise<PayoutView[]> {
  await connectToDatabase();
  const docs = await Payout.find({ creatorId })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
    .exec();
  return docs.map((p) => ({
    reference: String(p.reference),
    amount: p.amount ?? 0,
    status: p.status as PayoutStatus,
    note: String(p.note ?? ''),
    requestedAt: iso((p as { createdAt?: Date }).createdAt),
    processedAt: iso(p.processedAt),
  }));
}

export type RequestPayoutResult =
  | { ok: true; reference: string; amount: number }
  | { ok: false; error: string };

/**
 * Record a payout request for the creator's full available balance.
 *
 * Guards: the profile must be approved, the balance must meet the minimum, and
 * there must be no payout already in progress. No money moves here — staff move
 * the request through approved → paid in admin, which is where a live Stripe
 * Connect transfer would later be triggered.
 */
export async function requestPayout(creatorId: string): Promise<RequestPayoutResult> {
  await connectToDatabase();

  const profile = await CreatorProfile.findOne({ userId: creatorId }).lean().exec();
  if (!profile || profile.status !== 'approved') {
    return { ok: false, error: 'Only approved creators can request payouts.' };
  }

  const open = await Payout.findOne({
    creatorId,
    status: { $in: ['requested', 'approved'] },
  })
    .lean()
    .exec();
  if (open) {
    return { ok: false, error: 'You already have a payout in progress.' };
  }

  const balance = await getCreatorBalance(creatorId);
  if (!balance.canRequest) {
    return {
      ok: false,
      error: `You need at least $${(PAYOUT_MIN_CENTS / 100).toFixed(0)} available to request a payout.`,
    };
  }

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const doc = await Payout.create({
        reference: generateReference('PO'),
        creatorId,
        creatorHandle: profile.handle,
        email: profile.email ?? '',
        amount: balance.availableCents,
        status: 'requested',
      });
      return { ok: true, reference: doc.reference, amount: balance.availableCents };
    } catch (err) {
      if (isDuplicateKeyError(err)) continue;
      throw err;
    }
  }
  return { ok: false, error: 'Could not submit your payout request. Please try again.' };
}

export { EMPTY_BALANCE };
