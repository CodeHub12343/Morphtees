import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A creator's public identity and application state.
 *
 * One profile per user account (`userId` unique). A creator "applies" by creating
 * a pending profile; staff move it to 'approved' in the admin moderation queue,
 * which also flips the user's role to 'creator'. Only an approved profile can
 * publish designs or own a public storefront at /creators/:handle.
 *
 * `handle` is the storefront slug — lowercase, unique, URL-safe. It is validated
 * in `@/lib/validation/creator` before it ever reaches here.
 */
const CreatorProfileSchema = new Schema(
  {
    reference: { type: String, required: true, unique: true, index: true },
    userId: { type: String, required: true, unique: true, index: true },
    handle: { type: String, required: true, unique: true, index: true, lowercase: true, trim: true },
    displayName: { type: String, required: true, trim: true },
    bio: { type: String, default: '', trim: true },
    email: { type: String, default: '', index: true },
    links: {
      website: { type: String, default: '' },
      instagram: { type: String, default: '' },
      x: { type: String, default: '' },
      tiktok: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'suspended'],
      default: 'pending',
      index: true,
    },
    /** The userId of the approved creator who referred this one (if any). */
    referredBy: { type: String, default: null, index: true },
    /** The referrer's handle at sign-up time, kept for display. */
    referredByHandle: { type: String, default: '' },
  },
  { timestamps: true },
);

export type CreatorProfileDoc = InferSchemaType<typeof CreatorProfileSchema>;

export const CreatorProfile: Model<CreatorProfileDoc> =
  (models.CreatorProfile as Model<CreatorProfileDoc>) ??
  model<CreatorProfileDoc>('CreatorProfile', CreatorProfileSchema);
