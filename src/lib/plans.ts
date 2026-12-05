/**
 * The canonical design-service plans.
 *
 * Client-safe (no database imports), so both the AI Portal UI and the checkout
 * route import it. The server always prices from this list — a Buy button sends
 * only a plan `id`, never an amount, so a tampered client cannot change what it
 * is charged. Prices are the proposed retail figures already shown on the
 * portal; `amount` is the same value in cents for Stripe.
 */

export type PlanKind = 'AI' | 'HUMAN';
export type PlanId = 'ai-pack' | 'ai-unlimited' | 'human-text' | 'human-pro';

export type Plan = {
  id: PlanId;
  name: string;
  kind: PlanKind;
  /** Charge amount in cents. */
  amount: number;
  priceLabel: string;
  description: string;
};

export const PLANS: readonly Plan[] = [
  {
    id: 'ai-pack',
    name: 'AI Design Pack',
    kind: 'AI',
    amount: 1000,
    priceLabel: '$10',
    description: 'Three AI-generated line-art designs from your prompts.',
  },
  {
    id: 'ai-unlimited',
    name: 'Unlimited AI Designs',
    kind: 'AI',
    amount: 2499,
    priceLabel: '$24.99',
    description: 'Unlimited AI-generated design creations while your plan is active.',
  },
  {
    id: 'human-text',
    name: 'Text-to-Human Design',
    kind: 'HUMAN',
    amount: 2000,
    priceLabel: '$20',
    description: 'A MorphTees designer draws one design from your written brief.',
  },
  {
    id: 'human-pro',
    name: 'Professional Design Package',
    kind: 'HUMAN',
    amount: 10000,
    priceLabel: '$100',
    description: 'Ten professionally created concepts for a collection, team or brand.',
  },
];

/** Look up a plan by its id. Returns undefined for an unknown id. */
export function findPlan(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}
