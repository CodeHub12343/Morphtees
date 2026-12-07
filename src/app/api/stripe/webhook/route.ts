import { NextResponse, type NextRequest } from 'next/server';
import type Stripe from 'stripe';
import { getStripe, isStripeConfigured } from '@/lib/stripe';
import { markPreOrderPaid } from '@/lib/preorders';
import { markPurchasePaid } from '@/lib/purchases';
import { markPartnershipPaid } from '@/lib/partnerships-store';
import { markCreatorOrderPaid } from '@/lib/creator-orders';
import { activateManufacturingPartner } from '@/lib/manufacturing-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/stripe/webhook — Stripe event sink.
 *
 * The raw body is verified against STRIPE_WEBHOOK_SECRET before anything is
 * trusted; an unverified payload is rejected. On `checkout.session.completed`
 * the matching pre-order or purchase (identified by metadata.reference) is
 * marked paid. This is the only place payment status is ever set.
 *
 * Local testing: `stripe listen --forward-to localhost:3001/api/stripe/webhook`
 * then use the printed whsec_... as STRIPE_WEBHOOK_SECRET.
 */
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!isStripeConfigured() || !secret) {
    return NextResponse.json({ error: 'Webhook not configured.' }, { status: 503 });
  }

  const signature = req.headers.get('stripe-signature');
  if (!signature) {
    return NextResponse.json({ error: 'Missing signature.' }, { status: 400 });
  }

  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch (err) {
    console.error('Stripe signature verification failed:', err);
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 400 });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const kind = session.metadata?.kind;
      const reference = session.metadata?.reference;
      if (reference && kind === 'preorder') {
        await markPreOrderPaid(reference, session.id);
      } else if (reference && kind === 'plan') {
        await markPurchasePaid(reference, session.id);
      } else if (reference && kind === 'partnership') {
        await markPartnershipPaid(reference, session.id);
      } else if (reference && kind === 'creator-design') {
        await markCreatorOrderPaid(reference, session.id);
      } else if (reference && kind === 'manufacturing-retainer') {
        // Claims the one exclusive manufacturing slot — the partial unique index
        // guarantees at most one partner ever activates.
        await activateManufacturingPartner(reference, session.id);
      }
    }
  } catch (err) {
    // Log and return 500 so Stripe retries rather than dropping the event.
    console.error('Webhook handling failed:', err);
    return NextResponse.json({ error: 'Handler error.' }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
