import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getApprovedDesign } from '@/lib/creators';
import { createCreatorOrder, attachCreatorOrderSession, priceToCents } from '@/lib/creator-orders';
import { getStripe, isStripeConfigured, CURRENCY } from '@/lib/stripe';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/checkout/creator-design — buy a creator's design. Body: { designRef }.
 * The price comes from the approved Design on the server, never from the client.
 * A creator cannot buy their own design (it would self-pay a commission).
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

  const designRef = (body as { designRef?: unknown })?.designRef;
  if (typeof designRef !== 'string') {
    return NextResponse.json({ error: 'Missing design.' }, { status: 400 });
  }

  const design = await getApprovedDesign(designRef);
  if (!design) {
    return NextResponse.json({ error: 'This design is not available.' }, { status: 404 });
  }
  const amount = priceToCents(design.price);
  if (amount <= 0) {
    return NextResponse.json({ error: 'This design is not priced for sale yet.' }, { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    if (session?.user?.id && session.user.id === design.creatorId) {
      return NextResponse.json({ error: 'You cannot buy your own design.' }, { status: 400 });
    }
    const email = session?.user?.email ?? undefined;

    const { reference } = await createCreatorOrder({
      designRef: design.reference,
      designTitle: design.title,
      creatorId: design.creatorId,
      creatorHandle: design.creatorHandle,
      amount,
      buyerUserId: session?.user?.id ?? null,
      buyerEmail: email,
      collaborator: design.collaborator,
    });

    const origin = req.nextUrl.origin;
    const checkout = await getStripe().checkout.sessions.create({
      mode: 'payment',
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: CURRENCY,
            unit_amount: amount,
            product_data: {
              name: `${design.title} — by @${design.creatorHandle}`,
              description: 'MorphTees creator design · solar-active tee',
            },
          },
        },
      ],
      customer_email: email,
      metadata: { kind: 'creator-design', reference, designRef: design.reference },
      success_url: `${origin}/checkout/success?type=creator-design&ref=${reference}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/creators/${design.creatorHandle}`,
    });

    if (!checkout.url) {
      return NextResponse.json({ error: 'Could not start checkout.' }, { status: 502 });
    }
    await attachCreatorOrderSession(reference, checkout.id);
    return NextResponse.json({ url: checkout.url, reference }, { status: 200 });
  } catch (err) {
    console.error('Creator design checkout failed:', err);
    return NextResponse.json(
      { error: 'We could not start checkout right now. Please try again.' },
      { status: 503 },
    );
  }
}
