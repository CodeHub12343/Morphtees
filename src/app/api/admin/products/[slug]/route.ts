import { NextResponse } from 'next/server';
import { getStaffSession, updateProduct } from '@/lib/admin';
import type { ProductPatch } from '@/lib/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * PATCH /api/admin/products/:slug — edit availability, featured flag or price.
 * Staff only; anyone else gets 404.
 */
export async function PATCH(
  req: Request,
  { params }: { params: { slug: string } },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  let body: ProductPatch;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  try {
    const result = await updateProduct(params.slug, body);
    if (!result.ok) {
      const code = result.error === 'Product not found.' ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status: code });
    }
    return NextResponse.json({ ok: true, product: result.product });
  } catch (err) {
    console.error('Admin product update failed:', err);
    return NextResponse.json({ error: 'Could not update.' }, { status: 503 });
  }
}
