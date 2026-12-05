import { NextResponse, type NextRequest } from 'next/server';
import { getProductBySlug } from '@/lib/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/products/:slug — one design, or 404. */
export async function GET(_req: NextRequest, { params }: { params: { slug: string } }) {
  const product = await getProductBySlug(params.slug);
  if (!product) {
    return NextResponse.json({ error: 'Design not found' }, { status: 404 });
  }
  return NextResponse.json({ product });
}
