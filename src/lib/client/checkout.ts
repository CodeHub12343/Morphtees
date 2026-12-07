import type { CartItem } from '@/lib/client/cart-store';
import type { PreOrderLineInput } from '@/lib/validation/preorder';
import type { PreOrderContact, PreOrderShipping } from '@/lib/client/cart';

/**
 * Client glue for Stripe checkout. Each call hits a checkout route that returns
 * a Stripe-hosted URL, then sends the browser there. Nothing sensitive is
 * handled in the page — card entry happens entirely on Stripe.
 */

/** Map live cart items to the pre-order API's line shape. */
export function itemsToPreorderLines(items: CartItem[]): PreOrderLineInput[] {
  return items.map((l) => ({
    slug: l.slug,
    name: l.name,
    style: l.style,
    size: l.size,
    extras: l.extras,
    unit: l.unit,
    addon: l.addon,
    quantity: Math.max(1, l.qty),
  }));
}

async function startCheckout(
  url: string,
  payload: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      return { ok: false, error: data.error ?? 'Could not start checkout.' };
    }
    window.location.assign(data.url);
    return { ok: true };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}

export type PreorderCheckoutArgs = {
  lines: PreOrderLineInput[];
  contact: PreOrderContact;
  shipping?: PreOrderShipping;
  acknowledged: boolean;
};

/** Create the pre-order and redirect to Stripe to pay the item subtotal. */
export function startPreorderCheckout(args: PreorderCheckoutArgs) {
  return startCheckout('/api/checkout/preorder', args);
}

/** Start Stripe checkout for a design-service plan by its id. */
export function startPlanCheckout(planId: string) {
  return startCheckout('/api/checkout/plan', { planId });
}

/**
 * Start Stripe checkout for a Brand Partnership package by its id. Pass
 * `plan: 'milestones'` to pay eligible ($499+) packages in installments — the
 * server charges only the first installment now and schedules the rest.
 */
export function startPartnershipCheckout(packageId: string, plan: 'upfront' | 'milestones' = 'upfront') {
  return startCheckout('/api/checkout/partnership', { packageId, plan });
}

/** Start Stripe checkout to buy a creator's design by its reference. */
export function startCreatorDesignCheckout(designRef: string) {
  return startCheckout('/api/checkout/creator-design', { designRef });
}
