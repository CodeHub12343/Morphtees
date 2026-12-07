import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A creator's request to withdraw their accrued commission balance.
 *
 * Phase 4 is COMPUTE-AND-DISPLAY only: this records the request and the staff
 * decision, but no real money moves. The `method` field and the 'approved'→'paid'
 * transition are the integration points where Stripe Connect transfers (plus KYC
 * and tax forms) would be wired in later — see `@/lib/payouts`.
 *
 * `amount` is snapshotted in cents when the request is made, from the creator's
 * then-available balance (lifetime commission minus prior paid/pending payouts).
 */
const PayoutSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    creatorId: { type: String, required: true, index: true },
    creatorHandle: { type: String, required: true, index: true },
    email: { type: String, default: '' },
    amount: { type: Number, required: true }, // cents
    currency: { type: String, default: 'usd' },
    status: {
      type: String,
      enum: ['requested', 'approved', 'paid', 'rejected'],
      default: 'requested',
      index: true,
    },
    /** How the payout will be settled — placeholder until Stripe Connect is wired. */
    method: { type: String, default: '' },
    /** Staff note or rejection reason. */
    note: { type: String, default: '' },
    /** Set when staff move the request out of 'requested'. */
    processedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

export type PayoutDoc = InferSchemaType<typeof PayoutSchema>;

export const Payout: Model<PayoutDoc> =
  (models.Payout as Model<PayoutDoc>) ?? model<PayoutDoc>('Payout', PayoutSchema);
