import type { CartLine } from '@/data/cart';
import type { PreOrderLineInput } from '@/lib/validation/preorder';

/**
 * Client-side glue between the cart UI and POST /api/preorders. Kept out of the
 * screen components so wiring either cart is a two-line change and both share
 * exactly one request path.
 */

export type PreOrderContact = {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
};

export type PreOrderShipping = {
  address?: string;
  city?: string;
  postalCode?: string;
  country?: string;
};

export type PreOrderResult = {
  reference: string;
  status: string;
  pricing: { subtotal: number; units: number; currency: string; note: string };
};

/** Turn the cart's display lines + quantity map into the API's line shape. */
export function buildPreorderLines(
  lines: CartLine[],
  qty: Record<string, number>,
): PreOrderLineInput[] {
  return lines.map((l) => ({
    slug: l.slug,
    name: l.name,
    style: l.style,
    size: l.size,
    extras: l.extras,
    unit: l.unit,
    addon: l.addon,
    quantity: Math.max(1, qty[l.id] ?? 1),
  }));
}

export type PlacePreorderArgs = {
  lines: PreOrderLineInput[];
  contact: PreOrderContact;
  shipping?: PreOrderShipping;
  acknowledged: boolean;
};

/** POST a pre-order. Resolves to a discriminated result rather than throwing. */
export async function placePreorder(
  args: PlacePreorderArgs,
): Promise<{ ok: true; data: PreOrderResult } | { ok: false; error: string }> {
  try {
    const res = await fetch('/api/preorders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: (data as { error?: string }).error ?? 'Something went wrong.' };
    }
    return { ok: true, data: data as PreOrderResult };
  } catch {
    return { ok: false, error: 'Network error. Please check your connection and try again.' };
  }
}
