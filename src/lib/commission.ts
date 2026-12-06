/**
 * The progressive creator commission ladder.
 *
 * Client-safe (no database imports): the partners page, the creator hub and the
 * Phase 3 commission ledger all import it. Ten levels, unlocked by lifetime
 * shirts sold; the rate applies to eligible merchandise revenue.
 *
 * Every number here is a PROPOSED program term from the client's blueprint, to
 * be finalized after manufacturing-cost validation and legal review. Change them
 * here and every surface follows.
 */

export type CommissionLevel = {
  level: number;
  name: string;
  /** Inclusive lower bound of lifetime shirts sold for this level. */
  minSales: number;
  /** Commission rate as a fraction (0.05 = 5%). */
  rate: number;
};

export const COMMISSION_LEVELS: readonly CommissionLevel[] = [
  { level: 1, name: 'New', minSales: 0, rate: 0.05 },
  { level: 2, name: 'Rising', minSales: 50, rate: 0.075 },
  { level: 3, name: 'Bronze', minSales: 100, rate: 0.1 },
  { level: 4, name: 'Silver', minSales: 250, rate: 0.125 },
  { level: 5, name: 'Gold', minSales: 500, rate: 0.15 },
  { level: 6, name: 'Platinum', minSales: 1000, rate: 0.175 },
  { level: 7, name: 'Diamond', minSales: 2500, rate: 0.2 },
  { level: 8, name: 'Elite', minSales: 5000, rate: 0.25 },
  { level: 9, name: 'Legendary', minSales: 10000, rate: 0.3 },
  { level: 10, name: 'Global', minSales: 25000, rate: 0.35 },
];

/** The level a creator is at for a given lifetime shirts-sold count. */
export function levelForSales(lifetimeSales: number): CommissionLevel {
  let current = COMMISSION_LEVELS[0];
  for (const lvl of COMMISSION_LEVELS) {
    if (lifetimeSales >= lvl.minSales) current = lvl;
    else break;
  }
  return current;
}

/** The next level up, or null if already at the top. */
export function nextLevel(lifetimeSales: number): CommissionLevel | null {
  const current = levelForSales(lifetimeSales);
  return COMMISSION_LEVELS.find((l) => l.level === current.level + 1) ?? null;
}

/** Render a rate fraction as a percent label, e.g. 0.075 → "7.5%". */
export function rateLabel(rate: number): string {
  return `${Number((rate * 100).toFixed(2))}%`;
}
