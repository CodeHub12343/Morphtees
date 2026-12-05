import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { preOrderInputSchema } from '@/lib/validation/preorder';
import { createPreOrder } from '@/lib/preorders';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/preorders — place a pre-order.
 * Validates the cart and customer details, computes totals server-side, stores
 * the order with status "pending_confirmation", and returns its reference.
 * Nothing is charged: MorphTees confirms by email first.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = preOrderInputSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? 'Please check the form and try again.';
    return NextResponse.json({ error: message, issues: parsed.error.issues }, { status: 400 });
  }

  try {
    const session = await getServerSession(authOptions);
    const result = await createPreOrder(parsed.data, session?.user?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Pre-order create failed:', err);
    return NextResponse.json(
      { error: 'We could not place the pre-order right now. Please try again.' },
      { status: 503 },
    );
  }
}
