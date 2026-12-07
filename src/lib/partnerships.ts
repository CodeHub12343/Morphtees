/**
 * The canonical Brand Partnership packages and à-la-carte services.
 *
 * Client-safe (no database imports), so both the /partners UI and the checkout
 * route import it — exactly like `@/lib/plans`. The server always prices from
 * this list: a Buy button sends only a package `id`, never an amount, so a
 * tampered client cannot change what it is charged. `amount` is in cents for
 * Stripe; `priceLabel` is the human figure shown on the page.
 *
 * EVERY figure here is a PROPOSED program term from the client's blueprint. It
 * is not a confirmed supplier cost. Finalize prices, design/sample counts, the
 * founding promotion, and payment structure after real manufacturing quotes and
 * legal review of the creator agreement. Change them here and the whole site
 * follows — never hardcode a price in a component.
 */

export type PackageTier =
  | 'independent'
  | 'starter'
  | 'launch'
  | 'professional'
  | 'premium'
  | 'national'
  | 'global';

export type Partnership = {
  id: PackageTier;
  name: string;
  tagline: string;
  /** Who the tier is for, one short line. */
  target: string;
  /** One-time setup fee in cents. 0 means free (no Stripe checkout). */
  amount: number;
  /** Founding-promo price in cents, or null if the tier has no promo. */
  foundingAmount: number | null;
  priceLabel: string;
  foundingLabel: string | null;
  /** Included approved designs. */
  designs: number;
  /** Included physical sample shirts. */
  samples: number;
  /** Whether to visually feature this tier (the recommended primary offer). */
  highlight?: boolean;
  features: string[];
};

export const PACKAGES: readonly Partnership[] = [
  {
    id: 'independent',
    name: 'Independent Creator',
    tagline: 'Start selling for free',
    target: 'Beginning artists',
    amount: 0,
    foundingAmount: null,
    priceLabel: 'Free',
    foundingLabel: null,
    designs: 3,
    samples: 0,
    features: [
      'Self-service marketplace access',
      'Up to 3 approved designs',
      'Standard creator storefront',
      'Digital product mockups',
      'Manufacturing & distribution as orders arrive',
      'Progressive 5–35% commission system',
    ],
  },
  {
    id: 'starter',
    name: 'Creator Starter',
    tagline: 'For emerging artists',
    target: 'Individual designers',
    amount: 9900,
    foundingAmount: 4900,
    priceLabel: '$99',
    foundingLabel: '$49',
    designs: 5,
    samples: 1,
    features: [
      'Up to 5 designs',
      'Personalized storefront',
      'Professional artwork preparation',
      'Solar-active color configuration',
      'One physical sample shirt',
      'Three social promo graphics',
    ],
  },
  {
    id: 'launch',
    name: 'Brand Launch',
    tagline: 'For new clothing brands',
    target: 'Entrepreneurs',
    amount: 49900,
    foundingAmount: 24900,
    priceLabel: '$499',
    foundingLabel: '$249',
    designs: 10,
    samples: 5,
    highlight: true,
    features: [
      'Up to 10 designs',
      'Five physical sample shirts',
      'Branded storefront',
      'Logo & branding assistance',
      'Five promotional videos',
      '$100 paid advertising budget',
      'Manufacturing & distribution coordination',
    ],
  },
  {
    id: 'professional',
    name: 'Professional Brand',
    tagline: 'For serious entrepreneurs',
    target: 'Established creators',
    amount: 150000,
    foundingAmount: 99900,
    priceLabel: '$1,500',
    foundingLabel: '$999',
    designs: 25,
    samples: 10,
    features: [
      'Up to 25 designs',
      'Ten physical sample shirts',
      'Professional brand development',
      'Ten promotional videos',
      '$300 paid advertising budget',
      'Email marketing campaign',
      '90-day marketing support',
      'Sales analytics dashboard',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Brand',
    tagline: 'For influencers & businesses',
    target: 'Influencers and businesses',
    amount: 300000,
    foundingAmount: 199900,
    priceLabel: '$3,000',
    foundingLabel: '$1,999',
    designs: 50,
    samples: 25,
    features: [
      'Up to 50 designs',
      '25 physical sample shirts',
      'Custom brand packaging development',
      '20 promotional videos',
      '$750 paid advertising budget',
      'Featured marketplace placement',
      'Six months of marketing support',
      'Dedicated account representative',
    ],
  },
  {
    id: 'national',
    name: 'National Brand',
    tagline: 'For nationwide distribution',
    target: 'Established clothing brands',
    amount: 500000,
    foundingAmount: 350000,
    priceLabel: '$5,000',
    foundingLabel: '$3,500',
    designs: 100,
    samples: 50,
    features: [
      'Up to 100 designs',
      '50 physical sample shirts',
      '30 promotional videos',
      '$1,500 paid advertising budget',
      'National retail outreach',
      'Wholesale distribution assistance',
      'Twelve months of marketing support',
      'Dedicated brand manager',
    ],
  },
  {
    id: 'global',
    name: 'Global Brand',
    tagline: 'Full-service collaboration',
    target: 'Major brands and celebrities',
    amount: 1000000,
    foundingAmount: 750000,
    priceLabel: '$10,000+',
    foundingLabel: '$7,500',
    designs: 250,
    samples: 100,
    features: [
      'Up to 250 designs',
      '100 physical sample shirts',
      '50 promotional videos',
      '$3,000 paid advertising budget',
      'International distribution development',
      'Global retailer outreach',
      'Licensing opportunities',
      'Twelve months strategic brand management',
      'Custom manufacturing agreements',
    ],
  },
];

/**
 * Founding-creator promotion. While `active` and fewer than `cap` founding
 * orders have been paid, paid tiers are offered at their `foundingAmount`. The
 * server enforces the cap at checkout — the client never decides the price.
 */
export const FOUNDING = { active: true, cap: 100 } as const;

/**
 * Milestone (installment) billing for larger packages.
 *
 * Packages whose charged price is at least `MILESTONE_MIN_CENTS` may be paid in
 * these installments instead of in full. The FIRST installment is charged at
 * checkout through the normal Stripe Checkout path; the remaining installments
 * are recorded on the order as a schedule and charged later. Collecting those
 * later installments (a billing job, or Stripe invoices once the creator
 * agreement is signed) is a deliberate integration point — this phase ships the
 * schedule and the first real payment, not automated future charges.
 *
 * The fractions sum to 1; the first installment absorbs any rounding remainder
 * so the installments always add back to the contract total to the exact cent.
 * Like every figure here, the threshold and split are PROPOSED program terms,
 * pending legal review of the creator agreement — change them here only.
 */
export const MILESTONE_MIN_CENTS = 49900; // $499 — the Brand Launch tier and up

export const MILESTONE_SPLITS: readonly { label: string; dueLabel: string; fraction: number }[] = [
  { label: 'Onboarding', dueLabel: 'Due today', fraction: 0.5 },
  { label: 'Design approval', dueLabel: '~30 days', fraction: 0.25 },
  { label: 'Launch', dueLabel: '~60 days', fraction: 0.25 },
];

export type MilestoneInstallment = {
  index: number;
  label: string;
  dueLabel: string;
  /** Amount for this installment, in cents. */
  amount: number;
};

/** Whether a charged price (in cents) qualifies for milestone billing. */
export function supportsMilestones(chargedCents: number): boolean {
  return chargedCents >= MILESTONE_MIN_CENTS;
}

/**
 * Split a total (in cents) into the milestone installments. The first
 * installment takes any rounding remainder, so the parts always sum to
 * `totalCents` exactly — the buyer is never over- or under-charged by a cent.
 */
export function milestonePlan(totalCents: number): MilestoneInstallment[] {
  const parts = MILESTONE_SPLITS.map((s, i) => ({
    index: i,
    label: s.label,
    dueLabel: s.dueLabel,
    amount: Math.round(totalCents * s.fraction),
  }));
  const allocated = parts.reduce((sum, p) => sum + p.amount, 0);
  if (parts.length > 0) parts[0].amount += totalCents - allocated;
  return parts;
}

/** À-la-carte services a creator can buy without upgrading their package. */
export const SERVICES: readonly { name: string; fee: string }[] = [
  { name: 'Additional design setup', fee: '$25–$75' },
  { name: 'Custom graphic design', fee: '$50–$250' },
  { name: 'Solar-active ink preparation', fee: '$50–$150 per design' },
  { name: 'Specialty screen printing setup', fee: '$75–$300 per design' },
  { name: 'Physical sample shirt', fee: '$25–$45' },
  { name: 'Logo development', fee: '$99–$299' },
  { name: 'Promotional graphic', fee: '$25' },
  { name: 'Promotional video', fee: '$75–$250' },
  { name: 'Custom packaging development', fee: '$250–$500' },
  { name: 'Email marketing campaign', fee: '$150–$500' },
  { name: 'Advertising management', fee: '15–20% of ad spend' },
  { name: 'Dedicated brand management', fee: '$299–$999 / month' },
];

/** Look up a package by its id. Returns undefined for an unknown id. */
export function findPackage(id: string): Partnership | undefined {
  return PACKAGES.find((p) => p.id === id);
}

/**
 * The price (in cents) a package should actually be charged, given whether the
 * founding promo still applies. Never trust a client to compute this.
 */
export function priceFor(pkg: Partnership, founding: boolean): number {
  return founding && pkg.foundingAmount != null ? pkg.foundingAmount : pkg.amount;
}
