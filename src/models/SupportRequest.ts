import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A support / design-assistance message. A person replies by email; this record
 * is the queue. Response time is deliberately not stored or promised here — the
 * UI shows a "[RESPONSE TIME]" placeholder for MorphTees to fill in.
 */
const SupportRequestSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    kind: { type: String, required: true },
    idea: { type: String, required: true },
    timing: { type: String, default: '' },
    quantity: { type: String, default: '' },
    hints: { type: [String], default: [] },
    contact: {
      name: { type: String, required: true },
      email: { type: String, required: true, index: true },
    },
    status: {
      type: String,
      enum: ['new', 'replied', 'closed'],
      default: 'new',
      index: true,
    },
  },
  { timestamps: true },
);

export type SupportRequestDoc = InferSchemaType<typeof SupportRequestSchema>;

export const SupportRequest: Model<SupportRequestDoc> =
  (models.SupportRequest as Model<SupportRequestDoc>) ??
  model<SupportRequestDoc>('SupportRequest', SupportRequestSchema);
