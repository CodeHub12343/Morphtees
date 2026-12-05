import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * An AI Creation Portal brief. The portal does not run a generator in this
 * build, so this records what the customer described — the real, useful lead —
 * which a pipeline or a designer can act on later. `status` tracks that work;
 * it never claims an image was produced.
 */
const DesignRequestSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    userId: { type: String, default: null, index: true },
    kind: { type: String, enum: ['ai'], default: 'ai' },
    prompt: { type: String, required: true },
    theme: { type: String, default: '' },
    lineWeight: { type: String, default: '' },
    teeStyle: { type: String, default: '' },
    savedConcept: { type: String, default: '' },
    status: {
      type: String,
      enum: ['pending', 'in_progress', 'delivered', 'cancelled'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true },
);

export type DesignRequestDoc = InferSchemaType<typeof DesignRequestSchema>;

export const DesignRequest: Model<DesignRequestDoc> =
  (models.DesignRequest as Model<DesignRequestDoc>) ??
  model<DesignRequestDoc>('DesignRequest', DesignRequestSchema);
