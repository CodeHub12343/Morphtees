import { NextResponse, type NextRequest } from 'next/server';
import { getPartnerForCheckout, attachPartnerSession } from '@/lib/manufacturing-store';
import { getStripe, isStripeConfigured, CURRENCY } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/manufacturing/checkout — start Stripe Checkout for the $10,000
 * exclusive retainer. Body: { partnerRef } (from the agreement step). The
 * amount comes from the reserved partner on the server, never the client. The
 * exclusive slot is NOT claimed here — only the verified webhook activates it.
 */
export async function POST(req: NextRequest) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: 'Secure payments are not enabled yet. Please try again later.' },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const partnerRef = (body as { partnerRef?: unknown })?.partnerRef;
  if (typeof partnerRef !== 'string') {
    return NextResponse.json({ error: 'Missing reservation reference.' }, { status: 400 });
  }

  const partner = await getPartnerForCheckout(partnerRef);
  if (!partner) {
    return NextResponse.json({ error: 'Reservation not found.' }, { status: 404 });
  }
  if (!partner.agreementAccepted) {
    return NextResponse.json({ error: 'Accept the agreement before payment.' }, { status: 400 });
  }
  if (!partner.reservationLive) {
    return NextResponse.json(
      { error: 'Your checkout reservation has expired. Please accept the agreement again.' },
      { status: 409 },
    );
  }

  try {
    const origin = req.nextUrl.origin;
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: partner.retainerCents,
            product_data: {
              name: 'Morph Tees — Exclusive Global Manufacturing Retainer',
              description: 'Refundable partnership retainer · exclusive global manufacturing & shipping · 10-year sponsorship',
            },
          },
        },
      ],
      customer_email: partner.email || undefined,
      metadata: { kind: 'manufacturing-retainer', reference: partner.reference },
      success_url: `${origin}/checkout/success?type=manufacturing&ref=${partner.reference}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/manufacturing`,
    });

    if (!checkout.url) {
      return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 });
    }
    await attachPartnerSession(partner.reference, checkout.id);
    return NextResponse.json({ url: checkout.url, reference: partner.reference }, { status: 200 });
  } catch (err) {
    console.error('Manufacturing checkout failed:', err);
    return NextResponse.json(
      { error: 'We could not start checkout right now. Please try again.' },
      { status: 503 },
    );
  }
}
