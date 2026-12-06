import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A Brand Partnership package purchase, paid through Stripe.
 *
 * Mirrors `Purchase` (design-service plans) but kept separate because a
 * partnership carries its own fields: the tier, whether the founding promo was
 * applied, and a snapshot of the included designs/samples at time of purchase.
 *
 * `status` starts 'pending_payment' when the checkout session is created and
 * becomes 'paid' only when the verified Stripe webhook confirms the session —
 * never from the browser. The charged amount is stored in cents exactly as sent
 * to Stripe, so the record is the source of truth even if the price list later
 * changes.
 */
const PartnershipOrderSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    packageId: { type: String, required: true },
    packageName: { type: String, required: true },
    tier: { type: String, required: true, index: true },
    /** set when a signed-in user buys; absent for guests */
    userId: { type: String, default: null, index: true },
    email: { type: String, default: '', index: true },
    /** true when the founding-creator promo price was charged */
    foundingApplied: { type: Boolean, default: false, index: true },
    designs: { type: Number, default: 0 },
    samples: { type: Number, default: 0 },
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

export type PartnershipOrderDoc = InferSchemaType<typeof PartnershipOrderSchema>;

export const PartnershipOrder: Model<PartnershipOrderDoc> =
  (models.PartnershipOrder as Model<PartnershipOrderDoc>) ??
  model<PartnershipOrderDoc>('PartnershipOrder', PartnershipOrderSchema);
