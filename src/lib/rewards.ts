/**
 * Creator rewards: achievement badges and the referral bonus rate.
 *
 * Client-safe (no database imports) so the hub, the storefront and server code
 * all share one definition. Badges are derived purely from a creator's stats —
 * there is nothing to store. Every threshold and the referral rate below are
 * PROPOSED program terms, pending final program design and legal review.
 */

/** Share of a referred creator's commission credited to their referrer (proposed). */
export const REFERRAL_REWARD_RATE = 0.05;

export type CreatorStats = {
  shirtsSold: number;
  earningsCents: number;
  referrals: number;
};

export type Badge = {
  id: string;
  label: string;
  icon: string;
  description: string;
};

type BadgeDef = Badge & { earned: (s: CreatorStats) => boolean };

const BADGE_DEFS: readonly BadgeDef[] = [
  { id: 'first-sale', label: 'First Sale', icon: '🎉', description: 'Sold your first shirt.', earned: (s) => s.shirtsSold >= 1 },
  { id: 'ten-club', label: '10 Club', icon: '⭐', description: 'Sold 10 shirts.', earned: (s) => s.shirtsSold >= 10 },
  { id: 'rising-star', label: 'Rising Star', icon: '🔥', description: 'Sold 50 shirts.', earned: (s) => s.shirtsSold >= 50 },
  { id: 'century', label: 'Century', icon: '💯', description: 'Sold 100 shirts.', earned: (s) => s.shirtsSold >= 100 },
  { id: 'earner-100', label: '$100 Earned', icon: '💵', description: 'Earned $100 in commission.', earned: (s) => s.earningsCents >= 10_000 },
  { id: 'earner-1k', label: '$1K Earned', icon: '💰', description: 'Earned $1,000 in commission.', earned: (s) => s.earningsCents >= 100_000 },
  { id: 'connector', label: 'Connector', icon: '🤝', description: 'Referred your first creator.', earned: (s) => s.referrals >= 1 },
  { id: 'squad', label: 'Squad Builder', icon: '👥', description: 'Referred 5 creators.', earned: (s) => s.referrals >= 5 },
];

/** Every badge, each flagged as earned or not — for progress displays. */
export function allBadges(stats: CreatorStats): Array<Badge & { earned: boolean }> {
  return BADGE_DEFS.map(({ earned, ...badge }) => ({ ...badge, earned: earned(stats) }));
}

/** Only the badges the creator has earned. */
export function earnedBadges(stats: CreatorStats): Badge[] {
  return BADGE_DEFS.filter((b) => b.earned(stats)).map(({ earned: _earned, ...badge }) => badge);
}
