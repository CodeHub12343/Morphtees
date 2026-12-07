import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A design submitted by a creator for the marketplace.
 *
 * In this phase a design is configured, not uploaded: the creator chooses a
 * theme, a line-art silhouette and two colours, and the site renders the tee
 * with the shared colour-driven art (`TeeArt`/`TeeThumb`) — no file storage
 * required. The product-accuracy invariant is preserved by that renderer: the
 * solar aura is drawn AROUND the line art, never inside it.
 *
 * `status` is the moderation state. Only 'approved' designs appear on the
 * creator's public storefront. `creatorHandle` is denormalised from the owning
 * CreatorProfile so the storefront and admin can render without a join.
 */
const DesignSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    creatorId: { type: String, required: true, index: true },
    creatorHandle: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    theme: { type: String, required: true, trim: true },
    themeKey: { type: String, required: true, index: true },
    blurb: { type: String, required: true, trim: true },
    detail: { type: String, default: '', trim: true },
    badge: { type: String, enum: ['Solar Kit', 'Classic', 'Premium'], default: 'Solar Kit' },
    /** Human-facing proposed retail price, e.g. "$69.99". Never a charged total. */
    price: { type: String, default: '$69.99' },
    /** Line-art silhouette rendered by TeeArt. */
    lineArt: { type: String, enum: ['rocket', 'simple', 'free'], default: 'rocket' },
    /** The two marker/solar colours the renderer uses, hex. */
    c1: { type: String, required: true },
    c2: { type: String, required: true },
    /**
     * Optional collaborator. When set, the collaborator earns `collaboratorSplit`
     * percent of each sale's commission; the owning creator earns the rest. The
     * collaborator's account is resolved (and must be an approved creator) at
     * purchase time, so an unknown handle simply means no split.
     */
    collaboratorHandle: { type: String, default: '' },
    collaboratorSplit: { type: Number, default: 0 }, // percent, 0–50
    status: {
      type: String,
      // 'draft' = saved in Creator Studio but not yet submitted; it never reaches
      // the moderation queue, the storefront or the marketplace until submitted.
      enum: ['draft', 'pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true },
);

export type DesignDoc = InferSchemaType<typeof DesignSchema>;

export const Design: Model<DesignDoc> =
  (models.Design as Model<DesignDoc>) ?? model<DesignDoc>('Design', DesignSchema);
