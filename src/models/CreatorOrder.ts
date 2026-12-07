import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A purchase of a creator's design, paid through Stripe.
 *
 * Like `Purchase`/`PartnershipOrder`: `status` starts 'pending_payment' and
 * becomes 'paid' only when the verified Stripe webhook confirms the session.
 * When it is marked paid, the creator's commission is snapshotted at their then
 * current progressive level — stored here so the earnings dashboard and any
 * later payout run read a fixed, auditable figure even if rates change.
 *
 * The charged amount is priced on the server from the approved Design, never
 * from the client.
 */
const CreatorOrderSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    designRef: { type: String, required: true, index: true },
    designTitle: { type: String, required: true },
    creatorId: { type: String, required: true, index: true },
    creatorHandle: { type: String, required: true, index: true },
    // buyer; absent for guests
    buyerUserId: { type: String, default: null, index: true },
    buyerEmail: { type: String, default: '', index: true },
    status: {
      type: String,
      enum: ['pending_payment', 'paid', 'cancelled'],
      default: 'pending_payment',
      index: true,
    },
    /**
     * Commission snapshot, filled when the order is marked paid. `amount` is the
     * OWNING creator's net share — the total commission minus any collaborator
     * share recorded below.
     */
    commission: {
      level: { type: Number, default: 0 },
      levelName: { type: String, default: '' },
      rate: { type: Number, default: 0 }, // fraction, e.g. 0.05
      amount: { type: Number, default: 0 }, // cents, owner's net share
    },
    /**
     * Optional collaborator split, snapshotted from the Design at order creation.
     * `amount` is filled when the order is marked paid. `userId`/`handle`/`split`
     * are empty/zero when the design had no valid collaborator.
     */
    collaborator: {
      userId: { type: String, default: '', index: true },
      handle: { type: String, default: '' },
      split: { type: Number, default: 0 }, // percent
      amount: { type: Number, default: 0 }, // cents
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

export type CreatorOrderDoc = InferSchemaType<typeof CreatorOrderSchema>;

export const CreatorOrder: Model<CreatorOrderDoc> =
  (models.CreatorOrder as Model<CreatorOrderDoc>) ??
  model<CreatorOrderDoc>('CreatorOrder', CreatorOrderSchema);
