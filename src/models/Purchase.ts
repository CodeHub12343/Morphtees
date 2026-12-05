import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A design-service plan purchase, paid through Stripe.
 *
 * Unlike a pre-order (an intake MorphTees confirms by email), a purchase is a
 * real, immediate payment. `status` starts 'pending_payment' when the checkout
 * session is created and becomes 'paid' only when Stripe's webhook confirms the
 * session — never from the browser, which cannot be trusted to report payment.
 * The charged amount is stored in cents exactly as sent to Stripe.
 */

const PurchaseSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    planId: { type: String, required: true },
    planName: { type: String, required: true },
    kind: { type: String, enum: ['AI', 'HUMAN'], required: true },
    // set when a signed-in customer buys; absent for guests
    userId: { type: String, default: null, index: true },
    email: { type: String, default: '', index: true },
    status: {
      type: String,
      enum: ['pending_payment', 'paid', 'cancelled'],
      default: 'pending_payment',
      index: true,
    },
    payment: {
      provider: { type: String, default: 'stripe' },
      stripeSessionId: { type: String, default: null, index: true },
      amount: { type: Number, required: true }, // cents
      currency: { type: String, default: 'usd' },
      paidAt: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

export type PurchaseDoc = InferSchemaType<typeof PurchaseSchema>;

export const Purchase: Model<PurchaseDoc> =
  (models.Purchase as Model<PurchaseDoc>) ?? model<PurchaseDoc>('Purchase', PurchaseSchema);
