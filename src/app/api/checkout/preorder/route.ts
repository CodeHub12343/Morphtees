import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { preOrderInputSchema } from '@/lib/validation/preorder';
import { createPreOrder, computeTotals, attachPreOrderSession } from '@/lib/preorders';
import { getStripe, isStripeConfigured, CURRENCY } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/checkout/preorder — place a pre-order and start Stripe Checkout.
 *
 * Validates the cart and customer details, stores the pre-order (totals and
 * line amounts recomputed server-side so a tampered client subtotal is never
 * used), then creates a Stripe Checkout session for the item subtotal. Shipping
 * and tax are not charged here — they are confirmed and billed separately, as
 * the cart UI states. Returns { url } to redirect the browser to Stripe.
 */
export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Payments are not configured yet. Please try again later.' },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = preOrderInputSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Please check the form and try again.';
    return NextResponse.json({ error: message, issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    const totals = computeTotals(parsed.data.lines);
    const { reference } = await createPreOrder(parsed.data, session?.user?.id ?? null);

    const origin = req.nextUrl.origin;
    const lineItems = parsed.data.lines.map((l) => ({
      quantity: l.quantity,
      price_data: {
        currency: CURRENCY,
        // the per-unit price plus any per-unit add-on, in cents
        unit_amount: Math.round((l.unit + l.addon) * 100),
        product_data: {
          name: l.name,
          description: [l.style, l.size, l.extras].filter(Boolean).join(' · '),
        },
      },
    }));

    const amountCents = Math.round(totals.subtotal * 100);
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: lineItems,
      customer_email: parsed.data.contact.email,
      metadata: { kind: 'preorder', reference },
      success_url: `${origin}/checkout/success?type=preorder&ref=${reference}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled?type=preorder`,
    });

    if (!checkout.url) {
      return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 });
    }
    await attachPreOrderSession(reference, checkout.id, amountCents);
    return NextResponse.json({ url: checkout.url, reference }, { status: 200 });
  } catch (err) {
    console.error('Pre-order checkout failed:', err);
    return NextResponse.json(
      { error: 'We could not start checkout right now. Please try again.' },
      { status: 503 },
    );
  }
}
