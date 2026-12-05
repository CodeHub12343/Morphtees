import { NextResponse, type NextRequest } from 'next/server';
import { getProducts, type ProductSort } from '@/lib/catalog';

// Mongoose needs the Node runtime, and the catalogue is queried per request.
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const SORTS: ProductSort[] = ['Featured', 'Newest', 'Price: low to high', 'Price: high to low'];

/**
 * GET /api/products?theme=Space&sort=Price:%20low%20to%20high
 * Lists the catalogue, mirroring the shop page's theme filter and sort control.
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const theme = searchParams.get('theme') ?? undefined;
  const sortParam = searchParams.get('sort');
  const sort = SORTS.includes(sortParam as ProductSort) ? (sortParam as ProductSort) : undefined;

  const products = await getProducts({ theme, sort });
  return NextResponse.json({ count: products.length, products });
}
