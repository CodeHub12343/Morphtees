/**
 * Seed the catalogue into MongoDB from the reviewed source of truth,
 * `src/data/products.ts`. Idempotent: upserts by slug, so re-running updates
 * existing designs rather than duplicating them.
 *
 * Run with:  npx tsx scripts/seed-products.ts
 */
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';

import { products, featured, heroSlug } from '../src/data/products';
import { Product } from '../src/models/Product';

const here = dirname(fileURLToPath(import.meta.url));

/** Read MONGODB_URI from the environment, or parse it out of .env.local. */
function resolveUri(): string {
  if (process.env.MONGODB_URI) return process.env.MONGODB_URI;
  try {
    const env = readFileSync(resolve(here, '..', '.env.local'), 'utf8');
    for (const line of env.split(/\r?\n/)) {
      const m = line.match(/^\s*MONGODB_URI\s*=\s*(.+)\s*$/);
      if (m) return m[1].trim();
    }
  } catch {
    /* fall through */
  }
  throw new Error('MONGODB_URI not found in environment or .env.local');
}

function priceToAmount(price: string): number {
  const n = Number(price.replace(/[^0-9.]/g, ''));
  return Number.isFinite(n) ? n : 0;
}

async function main() {
  const uri = resolveUri();
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  console.log('Connected to', mongoose.connection.name);

  const featuredSlugs = new Set(featured.map((p) => p.slug));

  const ops = products.map((p, i) => ({
    updateOne: {
      filter: { slug: p.slug },
      update: {
        $set: {
          ...p,
          priceAmount: priceToAmount(p.price),
          featured: featuredSlugs.has(p.slug),
          hero: p.slug === heroSlug,
          order: i,
        },
      },
      upsert: true,
    },
  }));

  const res = await Product.bulkWrite(ops);
  const total = await Product.countDocuments();

  console.log(
    `Upserted. inserted=${res.upsertedCount} modified=${res.modifiedCount} matched=${res.matchedCount}`,
  );
  console.log(`Catalogue now holds ${total} designs.`);

  await mongoose.disconnect();
  console.log('Done.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
