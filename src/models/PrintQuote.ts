import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A custom-printing quote request. No price is computed here on purpose — the
 * brief says every custom run is quoted by hand. We store the specification and
 * the contact; the team replies with a written quotation by email.
 *
 * Artwork is stored as metadata only (filename/size/type). The binary upload is
 * not wired in this phase; a designer requests the file, or file storage is
 * added later.
 */
const PrintQuoteSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    style: { type: String, required: true },
    shirtColor: { type: String, default: '' },
    placement: { type: String, default: '' },
    sizes: { type: Map, of: Number, default: {} },
    quantity: { type: Number, required: true },
    instructions: { type: String, default: '' },
    artwork: {
      filename: { type: String, default: '' },
      size: { type: Number },
      type: { type: String, default: '' },
      provided: { type: Boolean, default: false },
    },
    contact: {
      name: { type: String, required: true },
      org: { type: String, default: '' },
      email: { type: String, required: true, index: true },
      phone: { type: String, default: '' },
    },
    rightsConfirmed: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ['received', 'quoted', 'approved', 'cancelled'],
      default: 'received',
      index: true,
    },
  },
  { timestamps: true },
);

export type PrintQuoteDoc = InferSchemaType<typeof PrintQuoteSchema>;

export const PrintQuote: Model<PrintQuoteDoc> =
  (models.PrintQuote as Model<PrintQuoteDoc>) ??
  model<PrintQuoteDoc>('PrintQuote', PrintQuoteSchema);
