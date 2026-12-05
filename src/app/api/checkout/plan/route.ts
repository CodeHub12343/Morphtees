import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { findPlan } from '@/lib/plans';
import { createPurchase, attachPurchaseSession } from '@/lib/purchases';
import { getStripe, isStripeConfigured, CURRENCY } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/checkout/plan — start a Stripe Checkout session for a design plan.
 * Body: { planId }. The plan is priced from the server's canonical list, never
 * from the client. Returns { url } to redirect the browser to Stripe.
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

  const planId = (body as { planId?: unknown })?.planId;
  const plan = typeof planId === 'string' ? findPlan(planId) : undefined;
  if (!plan) {
    return NextResponse.json({ error: 'Unknown plan.' }, { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email ?? undefined;
    const { reference } = await createPurchase(plan, { userId: session?.user?.id ?? null, email });

    const origin = req.nextUrl.origin;
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: plan.amount,
            product_data: { name: plan.name, description: plan.description },
          },
        },
      ],
      customer_email: email,
      metadata: { kind: 'plan', reference, planId: plan.id },
      success_url: `${origin}/checkout/success?type=plan&ref=${reference}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/checkout/cancelled?type=plan`,
    });

    if (!checkout.url) {
      return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 });
    }
    await attachPurchaseSession(reference, checkout.id);
    return NextResponse.json({ url: checkout.url, reference }, { status: 200 });
  } catch (err) {
    console.error('Plan checkout failed:', err);
    return NextResponse.json(
      { error: 'We could not start checkout right now. Please try again.' },
      { status: 503 },
    );
  }
}
