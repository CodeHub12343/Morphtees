/**
 * Canonical content and terms for the Exclusive Global Manufacturing & Shipping
 * Portal. Client-safe (no database imports): both the public landing page and
 * the server import it, exactly like `@/lib/partnerships`.
 *
 * EVERY figure here is a PROPOSED program term from the client's brief, not a
 * confirmed offer. The retainer, repayment schedule and sponsorship length are
 * finalized in the signed manufacturing agreement after legal review. The public
 * landing page deliberately shows NO pricing (per the client's "Kickstarter-
 * ready landing page" direction) — these figures surface only inside the gated
 * application, agreement and partner dashboard.
 */

/** Bump when the agreement text materially changes, so acceptances are versioned. */
export const AGREEMENT_VERSION = '2026-12-draft-1';

export const RETAINER_CENTS = 1_000_000; // $10,000 refundable retainer
export const MONTHLY_CENTS = 100_000; // $1,000 / month
export const REPAYMENT_MONTHS = 10;
export const SPONSORSHIP_YEARS = 10;

/** Anticipated — NOT confirmed. Always presented as such, per the brief. */
export const MARKETING_COLLABORATOR = 'Jellop.com';

/** What the one exclusive partner receives. Public-safe marketing copy. */
export const PARTNER_BENEFITS: readonly string[] = [
  'Exclusive global Kickstarter manufacturing rights',
  'Exclusive global shipping and fulfillment rights',
  'Ten years of Morph Tees sponsorship',
  'Manufacturing of solar-active T-shirts and interactive coloring kits',
  'Potential production of water-based solar-active markers (subject to development)',
  'Priority access to future apparel designs and creator-marketplace merchandise',
  'International brand exposure throughout designated marketing',
  'Direct collaboration with Creative Design Networks',
  'Manufacturing revenue separate from retainer repayment',
  'Full repayment of the refundable retainer under the signed agreement',
];

/** The ten-year sponsorship deliverables and their duration. */
export const SPONSORSHIP_BENEFITS: readonly { benefit: string; duration: string }[] = [
  { benefit: 'Official global manufacturing sponsor recognition', duration: '10 years' },
  { benefit: 'Website logo placement', duration: '10 years' },
  { benefit: 'Business description and website backlink', duration: '10 years' },
  { benefit: 'Dedicated sponsor profile', duration: '10 years' },
  { benefit: 'Social media promotional recognition', duration: '10 years' },
  { benefit: 'Designated video marketing recognition', duration: '10 years' },
  { benefit: 'Kickstarter campaign recognition', duration: 'Campaign duration' },
  { benefit: 'Recognition in future promotional campaigns', duration: '10 years' },
  { benefit: 'Product packaging recognition, where agreed', duration: '10 years' },
  { benefit: 'Annual sponsorship renewal fees', duration: '$0' },
];

/** Manufacturing capability categories an applicant can declare. */
export const CAPABILITY_OPTIONS: readonly string[] = [
  'Screen printing',
  'Apparel manufacturing',
  'Global fulfillment & shipping',
  'Solar-active / specialty inks',
  'Water-based marker production',
  'Custom packaging',
  'International distribution',
];

/** The eight steps from application to activated exclusive partnership. */
export const PARTNER_JOURNEY: readonly string[] = [
  'Submit a manufacturing partner application',
  'Manufacturing capabilities verified by Morph Tees',
  'Review and accept the exclusive manufacturing agreement',
  'Reserve the single exclusive checkout',
  'Submit the refundable partnership retainer',
  'Payment verified — exclusive rights activate',
  'Ten-year sponsorship activates',
  'All other applications and checkouts permanently close',
];

export type RepaymentInstallment = {
  month: number;
  amountCents: number;
  remainingCents: number;
};

/**
 * Build the repayment schedule shown on the dashboard: `months` equal monthly
 * installments that pay the retainer down to zero. Display-only — this app never
 * executes the repayments; collecting them is an integration point for the
 * signed agreement.
 */
export function repaymentSchedule(
  retainerCents = RETAINER_CENTS,
  monthlyCents = MONTHLY_CENTS,
  months = REPAYMENT_MONTHS,
): RepaymentInstallment[] {
  const out: RepaymentInstallment[] = [];
  let remaining = retainerCents;
  for (let month = 1; month <= months; month += 1) {
    const amount = Math.min(monthlyCents, remaining);
    remaining -= amount;
    out.push({ month, amountCents: amount, remainingCents: remaining });
  }
  return out;
}
