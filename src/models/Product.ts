import { Schema, model, models, type InferSchemaType, type Model } from 'mongoose';

/**
 * A design in the first-run catalogue.
 *
 * The fields mirror `Product` in `src/data/products.ts` exactly, so the two are
 * interchangeable and the existing UI renders from either without a change. A
 * few derived fields are added for the shop's own controls:
 *   - `priceAmount` lets the API sort by price without parsing a currency string
 *   - `featured` / `hero` reproduce the pinned rails from the data file
 *   - `order` preserves the catalogue's original sequence for "Featured"/"Newest"
 *
 * The product-accuracy rule is a data invariant, not just copy: solar ink is
 * printed AROUND the line art and never inside it. Nothing here stores a colour
 * "inside" the art, and `detail` is carried verbatim from the reviewed source.
 */

const ProductSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    theme: { type: String, required: true },
    themeKey: { type: String, required: true, index: true },
    blurb: { type: String, required: true },
    detail: { type: String, required: true },
    /** Human-facing proposed retail price, e.g. "$69.99". Never a charged total. */
    price: { type: String, required: true },
    /** Numeric form of `price`, for sorting only. */
    priceAmount: { type: Number, required: true },
    badge: { type: String, enum: ['Solar Kit', 'Classic', 'Premium'], required: true },
    inks: { type: [String], default: [] },
    bg: { type: String, required: true },
    c1: { type: String, required: true },
    c2: { type: String, required: true },
    availability: { type: String, enum: ['In stock', 'Pre-order'], default: 'Pre-order' },
    featured: { type: Boolean, default: false },
    hero: { type: Boolean, default: false },
    order: { type: Number, default: 0, index: true },
  },
  { timestamps: true },
);

export type ProductDoc = InferSchemaType<typeof ProductSchema>;

export const Product: Model<ProductDoc> =
  (models.Product as Model<ProductDoc>) ?? model<ProductDoc>('Product', ProductSchema);
