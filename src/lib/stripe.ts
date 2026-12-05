import Stripe from 'stripe';

/**
 * Server-only Stripe client.
 *
 * The secret key is read lazily so the app still builds and every page that
 * does not take payment still renders when no key is configured. Routes that
 * actually need Stripe call `getStripe()` and surface a clear 503 if the key is
 * missing, rather than crashing the whole server at import time.
 *
 * Add to .env.local:
 *   STRIPE_SECRET_KEY=sk_test_...
 *   STRIPE_WEBHOOK_SECRET=whsec_...
 */

export class StripeNotConfiguredError extends Error {
  constructor() {
    super('Stripe is not configured. Add STRIPE_SECRET_KEY to .env.local.');
    this.name = 'StripeNotConfiguredError';
  }
}

export const CURRENCY = 'usd';

let client: Stripe | null = null;

/** The shared Stripe client. Throws `StripeNotConfiguredError` if no key is set. */
export function getStripe(): Stripe {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new StripeNotConfiguredError();
  if (!client) client = new Stripe(key);
  return client;
}

/** True when a secret key is configured at all. */
export const isStripeConfigured = (): boolean => Boolean(process.env.STRIPE_SECRET_KEY);
