import { connectToDatabase } from '@/lib/db';
import { CreatorProfile } from '@/models/CreatorProfile';
import { CreatorOrder } from '@/models/CreatorOrder';
import { REFERRAL_REWARD_RATE } from '@/lib/rewards';

/**
 * Server-only referral read for the creator hub.
 *
 * A creator's referral "code" is simply their handle: share
 * /creator?ref=<handle> and anyone who applies through it is attributed to you.
 * The projected reward is COMPUTE-AND-DISPLAY — a proposed share of referred
 * creators' commissions, shown for transparency and NOT added to the
 * withdrawable balance until the referral program is finalized.
 */

export type ReferredCreator = {
  handle: string;
  displayName: string;
  status: string;
  shirtsSold: number;
};

export type ReferralStats = {
  code: string;
  count: number;
  referredCommissionCents: number;
  projectedRewardCents: number;
  rewardRate: number;
  referred: ReferredCreator[];
};

export const EMPTY_REFERRALS: ReferralStats = {
  code: '',
  count: 0,
  referredCommissionCents: 0,
  projectedRewardCents: 0,
  rewardRate: REFERRAL_REWARD_RATE,
  referred: [],
};

/** Referral stats for a creator: who they referred and the projected reward. */
export async function getReferralStats(userId: string, handle: string): Promise<ReferralStats> {
  await connectToDatabase();

  const profiles = await CreatorProfile.find({ referredBy: userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .lean()
    .exec();

  const ids = profiles.map((p) => String(p.userId));

  // Per-referred-creator paid sales (count + commission), in one aggregate.
  const salesRows = ids.length
    ? await CreatorOrder.aggregate<{ _id: string; count: number; commission: number }>([
        { $match: { creatorId: { $in: ids }, status: 'paid' } },
        { $group: { _id: '$creatorId', count: { $sum: 1 }, commission: { $sum: '$commission.amount' } } },
      ]).exec()
    : [];

  const byCreator = new Map(salesRows.map((r) => [r._id, r]));
  const referredCommissionCents = salesRows.reduce((sum, r) => sum + (r.commission ?? 0), 0);

  return {
    code: handle,
    count: profiles.length,
    referredCommissionCents,
    projectedRewardCents: Math.round(referredCommissionCents * REFERRAL_REWARD_RATE),
    rewardRate: REFERRAL_REWARD_RATE,
    referred: profiles.map((p) => ({
      handle: String(p.handle),
      displayName: String(p.displayName),
      status: String(p.status),
      shirtsSold: byCreator.get(String(p.userId))?.count ?? 0,
    })),
  };
}
