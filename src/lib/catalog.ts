import { connectToDatabase } from '@/lib/db';
import { Product as ProductModel } from '@/models/Product';
import {
  products as staticProducts,
  themes as staticThemes,
  type Product,
} from '@/data/products';

/**
 * Read access to the catalogue.
 *
 * MongoDB is the system of record once seeded, but the catalogue is also the
 * site's static marketing content, so every read here falls back to the bundled
 * data in `@/data/products` if the database is unreachable. The UI therefore
 * renders identically whether Mongo is up, down or not yet seeded — adding the
 * backend can never take a page down.
 */

export type ProductSort = 'Featured' | 'Newest' | 'Price: low to high' | 'Price: high to low';

export type CatalogQuery = {
  /** Filter by `themeKey` (e.g. "Space"). Omit or "All" for everything. */
  theme?: string;
  sort?: ProductSort;
};

/** Parse a proposed-retail string like "$69.99" to a number for sorting. */
export function priceToAmount(price: string): number {
  const n = Number(price.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

/** Strip Mongo/Mongoose extras back to the plain `Product` the UI expects. */
function toProduct(doc: Record<string, unknown>): Product {
  return {
    slug: String(doc.slug),
    name: String(doc.name),
    theme: String(doc.theme),
    themeKey: String(doc.themeKey),
    blurb: String(doc.blurb),
    detail: String(doc.detail),
    price: String(doc.price),
    badge: doc.badge as Product['badge'],
    inks: Array.isArray(doc.inks) ? (doc.inks as string[]) : [],
    bg: String(doc.bg),
    c1: String(doc.c1),
    c2: String(doc.c2),
    availability: doc.availability as Product['availability'],
  };
}

function applySort(list: Product[], sort: ProductSort = 'Featured'): Product[] {
  const copy = [...list];
  switch (sort) {
    case 'Price: low to high':
      return copy.sort((a, b) => priceToAmount(a.price) - priceToAmount(b.price));
    case 'Price: high to low':
      return copy.sort((a, b) => priceToAmount(b.price) - priceToAmount(a.price));
    case 'Newest':
      return copy.reverse();
    case 'Featured':
    default:
      return copy;
  }
}

function filterAndSortStatic(query: CatalogQuery): Product[] {
  const theme = query.theme && query.theme !== 'All' ? query.theme : null;
  const list = theme ? staticProducts.filter((p) => p.themeKey === theme) : staticProducts;
  return applySort(list, query.sort);
}

export async function getProducts(query: CatalogQuery = {}): Promise<Product[]> {
  try {
    await connectToDatabase();

    const filter: Record<string, unknown> = {};
    if (query.theme && query.theme !== 'All') filter.themeKey = query.theme;

    const sortSpec: Record<string, 1 | -1> = (() => {
      switch (query.sort) {
        case 'Price: low to high':
          return { priceAmount: 1, order: 1 } as Record<string, 1 | -1>;
        case 'Price: high to low':
          return { priceAmount: -1, order: 1 } as Record<string, 1 | -1>;
        case 'Newest':
          return { order: -1 } as Record<string, 1 | -1>;
        case 'Featured':
        default:
          return { order: 1 } as Record<string, 1 | -1>;
      }
    })();

    const docs = await ProductModel.find(filter).sort(sortSpec).lean().exec();
    if (docs.length === 0) return filterAndSortStatic(query);
    return docs.map((d) => toProduct(d as unknown as Record<string, unknown>));
  } catch {
    return filterAndSortStatic(query);
  }
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  try {
    await connectToDatabase();
    const doc = await ProductModel.findOne({ slug }).lean().exec();
    if (!doc) return staticProducts.find((p) => p.slug === slug) ?? null;
    return toProduct(doc as unknown as Record<string, unknown>);
  } catch {
    return staticProducts.find((p) => p.slug === slug) ?? null;
  }
}

export async function getThemes(): Promise<string[]> {
  try {
    await connectToDatabase();
    const keys = await ProductModel.distinct('themeKey').exec();
    if (keys.length === 0) return staticThemes;
    // keep the curated order from the data file where possible
    const ordered = staticThemes.filter((t) => keys.includes(t));
    const extra = keys.filter((k) => !staticThemes.includes(k)).sort();
    return [...ordered, ...extra];
  } catch {
    return staticThemes;
  }
}
