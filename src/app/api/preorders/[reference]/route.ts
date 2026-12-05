import { NextResponse, type NextRequest } from 'next/server';
import { getPreOrderByReference } from '@/lib/preorders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/preorders/:reference — public order-status lookup, non-sensitive fields only. */
export async function GET(_req: NextRequest, { params }: { params: { reference: string } }) {
  try {
    const order = await getPreOrderByReference(params.reference);
    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }
    return NextResponse.json({ order });
  } catch (err) {
    console.error('Pre-order lookup failed:', err);
    return NextResponse.json({ error: 'Lookup failed. Please try again.' }, { status: 503 });
  }
}
