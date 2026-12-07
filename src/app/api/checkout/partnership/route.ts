import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { findPackage } from '@/lib/partnerships';
import { createPartnershipOrder, attachPartnershipSession } from '@/lib/partnerships-store';
import { getStripe, isStripeConfigured, CURRENCY } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/checkout/partnership — start a Stripe Checkout session for a Brand
 * Partnership package. Body: { packageId }. The price is set on the server from
 * the canonical list and the live founding-promo state, never from the client.
 * Returns { url } to redirect the browser to Stripe.
 *
 * The free Independent Creator tier is not purchasable here — the page links it
 * straight to sign-up. Posting it returns a clear 400 rather than a $0 session.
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

  const packageId = (body as { packageId?: unknown })?.packageId;
  const pkg = typeof packageId === 'string' ? findPackage(packageId) : undefined;
  if (!pkg) {
    return NextResponse.json({ error: 'Unknown package.' }, { status: 400 });
  }
  if (pkg.amount === 0) {
    return NextResponse.json(
      { error: 'This tier is free — just create a creator account to get started.' },
      { status: 400 },
    );
  }

  const planRaw = (body as { plan?: unknown })?.plan;
  const requestedPlan = planRaw === 'milestones' ? 'milestones' : 'upfront';

  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email ?? undefined;
    const { reference, chargeNow, foundingApplied, plan, installments } =
      await createPartnershipOrder(pkg, { userId: session?.user?.id ?? null, email }, requestedPlan);

    const label = foundingApplied ? `${pkg.name} (Founding Creator price)` : pkg.name;
    const description =
      plan === 'milestones'
        ? `Milestone 1 of ${installments.length} (${installments[0].label}) · ${pkg.designs} designs · ${pkg.samples} sample shirts`
        : `${pkg.designs} designs · ${pkg.samples} sample shirts · one-time setup`;
    const origin = req.nextUrl.origin;
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: chargeNow,
            product_data: {
              name: `MorphTees Partnership — ${label}`,
              description,
            },
          },
        },
      ],
      customer_email: email,
      metadata: { kind: 'partnership', reference, packageId: pkg.id, plan },
      success_url: `${origin}/checkout/success?type=partnership&ref=${reference}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled?type=partnership`,
    });

    if (!checkout.url) {
      return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 });
    }
    await attachPartnershipSession(reference, checkout.id);
    return NextResponse.json({ url: checkout.url, reference }, { status: 200 });
  } catch (err) {
    console.error('Partnership checkout failed:', err);
    return NextResponse.json(
      { error: 'We could not start checkout right now. Please try again.' },
      { status: 503 },
    );
  }
}
