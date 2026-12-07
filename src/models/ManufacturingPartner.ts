import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * The single exclusive global manufacturing & shipping partner.
 *
 * The whole portal exists to sell ONE position. Exclusivity is enforced by the
 * database, not by hiding a button: a partial unique index allows at most one
 * document with `exclusive: true`, so even two checkouts confirming at the exact
 * same instant cannot both activate — the second write fails the unique key.
 *
 * Lifecycle:
 *   reserved → a partner has a live checkout reservation (short TTL). Blocks
 *              others from starting checkout while it is unexpired.
 *   active   → payment confirmed by the verified Stripe webhook; `exclusive`
 *              flips true and the position is permanently closed to everyone
 *              else. This is the only place the slot is claimed.
 *   released → a reservation expired or was cancelled before payment; frees the
 *              slot again. Never set on an `active` record.
 *
 * Money note: `retainerCents` is the refundable retainer and `repayment` is the
 * agreed schedule, both stored for the dashboard to DISPLAY. This app never
 * moves real money — the Stripe path is key-gated and repayment installments are
 * compute-and-display, exactly like creator payouts. Real ACH/wire, legally
 * binding e-signature and any investor securities offering are deliberate
 * integration points left to the signed agreement, not simulated here.
 */
const InstallmentSchema = new Schema(
  {
    month: { type: Number, required: true },
    amountCents: { type: Number, required: true },
    remainingCents: { type: Number, required: true },
    status: { type: String, enum: ['scheduled', 'paid'], default: 'scheduled' },
    paidAt: { type: Date, default: null },
  },
  { _id: false },
);

const ManufacturingPartnerSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    /** The approved application this partner was promoted from. */
    applicationRef: { type: String, default: '' },
    companyName: { type: String, required: true },
    contactName: { type: String, default: '' },
    email: { type: String, default: '', index: true },
    /** set when a signed-in user completes checkout */
    userId: { type: String, default: null, index: true },

    status: {
      type: String,
      enum: ['reserved', 'active', 'released'],
      default: 'reserved',
      index: true,
    },
    /**
     * Only ONE document may ever carry `exclusive: true` (partial unique index
     * below). Set true only on payment confirmation.
     */
    exclusive: { type: Boolean, default: false },
    /**
     * The soft reservation lock. True while a partner holds the single checkout
     * (reserved) or owns it (active); unset when released/expired. A second
     * partial unique index (below) allows at most one `slotHold: true` document,
     * so only one company can hold a live checkout at a time — the "single
     * checkout reservation" the brief requires. No default: a document without
     * the field is simply outside the partial index.
     */
    slotHold: { type: Boolean },
    /** When a 'reserved' hold lapses and the slot frees up again. */
    reservationExpiresAt: { type: Date, default: null },

    /** Recorded acceptance of the manufacturing agreement (not a legal e-sign). */
    agreement: {
      acceptedAt: { type: Date, default: null },
      acceptedName: { type: String, default: '' },
      acceptedIp: { type: String, default: '' },
      version: { type: String, default: '' },
    },

    retainerCents: { type: Number, default: 1_000_000 }, // $10,000
    payment: {
      provider: { type: String, default: 'stripe' },
      stripeSessionId: { type: String, default: null, index: true },
      amount: { type: Number, default: 0 }, // cents actually charged
      currency: { type: String, default: 'usd' },
      paidAt: { type: Date, default: null },
    },

    repayment: {
      monthlyCents: { type: Number, default: 100_000 }, // $1,000
      months: { type: Number, default: 10 },
      startsAt: { type: Date, default: null },
      installments: { type: [InstallmentSchema], default: [] },
    },

    sponsorship: {
      years: { type: Number, default: 10 },
      startsAt: { type: Date, default: null },
      endsAt: { type: Date, default: null },
    },
  },
  { timestamps: true },
);

// The exclusivity guarantee, at the database layer: at most one active partner.
// A second simultaneous payment confirmation fails this unique key instead of
// creating a second exclusive partner.
ManufacturingPartnerSchema.index(
  { exclusive: 1 },
  { unique: true, partialFilterExpression: { exclusive: true } },
);

// The reservation guarantee: at most one live checkout hold at a time, so two
// applicants cannot both reach payment simultaneously.
ManufacturingPartnerSchema.index(
  { slotHold: 1 },
  { unique: true, partialFilterExpression: { slotHold: true } },
);

export type ManufacturingPartnerDoc = InferSchemaType<typeof ManufacturingPartnerSchema>;

export const ManufacturingPartner: Model<ManufacturingPartnerDoc> =
  (models.ManufacturingPartner as Model<ManufacturingPartnerDoc>) ??
  model<ManufacturingPartnerDoc>('ManufacturingPartner', ManufacturingPartnerSchema);
