import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A manufacturing-partner application. Many companies may apply; Morph Tees
 * verifies capabilities and approves candidates. Approval is the prerequisite to
 * reviewing the agreement and reserving the single exclusive checkout (later
 * phases) — it does NOT itself claim the exclusive slot. The slot is claimed
 * only when payment is confirmed (see `ManufacturingPartner`).
 */
const ManufacturingApplicationSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    /** set when a signed-in user applies; absent for guests */
    userId: { type: String, default: null, index: true },
    companyName: { type: String, required: true },
    website: { type: String, default: '' },
    contactName: { type: String, required: true },
    email: { type: String, required: true, index: true },
    phone: { type: String, default: '' },
    country: { type: String, required: true },
    capabilities: { type: [String], default: [] },
    monthlyCapacity: { type: String, default: '' },
    certifications: { type: String, default: '' },
    message: { type: String, default: '' },
    status: {
      type: String,
      enum: ['submitted', 'under_review', 'approved', 'rejected', 'withdrawn'],
      default: 'submitted',
      index: true,
    },
  },
  { timestamps: true },
);

export type ManufacturingApplicationDoc = InferSchemaType<typeof ManufacturingApplicationSchema>;

export const ManufacturingApplication: Model<ManufacturingApplicationDoc> =
  (models.ManufacturingApplication as Model<ManufacturingApplicationDoc>) ??
  model<ManufacturingApplicationDoc>('ManufacturingApplication', ManufacturingApplicationSchema);
