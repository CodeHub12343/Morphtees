import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A Brand Partnership package purchase, paid through Stripe.
 *
 * Mirrors `Purchase` (design-service plans) but kept separate because a
 * partnership carries its own fields: the tier, whether the founding promo was
 * applied, and a snapshot of the included designs/samples at time of purchase.
 *
 * `status` starts 'pending_payment' when the checkout session is created. The
 * verified Stripe webhook is the only thing that advances it — never the
 * browser. For an upfront order it goes straight to 'paid'. For a milestone
 * order it becomes 'active' once the first installment is paid and 'paid' only
 * when every installment is settled.
 *
 * `payment.amount` is the full contract total in cents (the source of truth even
 * if the price list later changes); `billing.installments` carries the per-
 * installment breakdown. An upfront order has a single installment for the full
 * amount, so the same code path serves both.
 */
const InstallmentSchema = new Schema(
  {
    index: { type: Number, required: true },
    label: { type: String, required: true },
    dueLabel: { type: String, default: '' },
    amount: { type: Number, required: true }, // cents
    status: { type: String, enum: ['pending', 'paid'], default: 'pending' },
    stripeSessionId: { type: String, default: null },
    paidAt: { type: Date, default: null },
  },
  { _id: false },
);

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
      enum: ['pending_payment', 'active', 'paid', 'cancelled'],
      default: 'pending_payment',
      index: true,
    },
    payment: {
      provider: { type: String, default: 'stripe' },
      stripeSessionId: { type: String, default: null, index: true },
      amount: { type: Number, required: true }, // cents — full contract total
      currency: { type: String, default: 'usd' },
      paidAt: { type: Date, default: null },
    },
    billing: {
      plan: { type: String, enum: ['upfront', 'milestones'], default: 'upfront' },
      installments: { type: [InstallmentSchema], default: [] },
    },
  },
  { timestamps: true },
);

export type PartnershipOrderDoc = InferSchemaType<typeof PartnershipOrderSchema>;

export const PartnershipOrder: Model<PartnershipOrderDoc> =
  (models.PartnershipOrder as Model<PartnershipOrderDoc>) ??
  model<PartnershipOrderDoc>('PartnershipOrder', PartnershipOrderSchema);
