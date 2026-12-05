import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A pre-order: a customer's order, paid up front through Stripe for the item
 * subtotal. `status` tracks the fulfilment conversation (sizes, production
 * timing) that MorphTees still confirms by email; the separate `payment`
 * sub-document tracks the Stripe charge. Payment is marked 'paid' only by the
 * Stripe webhook, never from the browser.
 *
 * Totals are stored as computed by the server from the submitted quantities and
 * proposed-retail unit prices. Shipping and tax are deliberately absent from the
 * amount charged today — matching the "[CONFIRMED LATER]" lines in the cart UI,
 * they are billed separately once confirmed.
 */

const LineSchema = new Schema(
  {
    slug: { type: String, required: true },
    name: { type: String, required: true },
    style: { type: String, required: true },
    size: { type: String, required: true },
    extras: { type: String, default: '' },
    unit: { type: Number, required: true },
    addon: { type: Number, default: 0 },
    quantity: { type: Number, required: true },
    lineTotal: { type: Number, required: true },
  },
  { _id: false },
);

const PreOrderSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    // set when a signed-in customer places the order; absent for guests
    userId: { type: String, default: null, index: true },
    status: {
      type: String,
      enum: ['pending_confirmation', 'confirmed', 'cancelled'],
      default: 'pending_confirmation',
      index: true,
    },
    lines: { type: [LineSchema], required: true },
    contact: {
      firstName: { type: String, required: true },
      lastName: { type: String, required: true },
      email: { type: String, required: true, index: true },
      phone: { type: String, default: '' },
    },
    shipping: {
      address: { type: String, default: '' },
      city: { type: String, default: '' },
      postalCode: { type: String, default: '' },
      country: { type: String, default: '' },
    },
    pricing: {
      currency: { type: String, default: 'USD' },
      itemsTotal: { type: Number, required: true },
      addonsTotal: { type: Number, required: true },
      subtotal: { type: Number, required: true },
      units: { type: Number, required: true },
      // honest label carried with the record
      note: {
        type: String,
        default: 'Proposed retail pricing. Shipping, tax and final total confirmed by email.',
      },
    },
    payment: {
      provider: { type: String, default: 'stripe' },
      status: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid', index: true },
      stripeSessionId: { type: String, default: null, index: true },
      // cents actually charged today (the item subtotal)
      amount: { type: Number, default: 0 },
      currency: { type: String, default: 'usd' },
      paidAt: { type: Date, default: null },
    },
    acknowledged: { type: Boolean, required: true },
    hasPreorderItems: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export type PreOrderDoc = InferSchemaType<typeof PreOrderSchema>;

export const PreOrder: Model<PreOrderDoc> =
  (models.PreOrder as Model<PreOrderDoc>) ?? model<PreOrderDoc>('PreOrder', PreOrderSchema);
