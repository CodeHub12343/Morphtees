import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { creatorApplicationSchema } from '@/lib/validation/creator';
import { applyAsCreator } from '@/lib/creators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/creator/apply — create a pending creator profile. Sign-in required. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Please sign in to apply.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = creatorApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.' },
      { status: 400 },
    );
  }

  try {
    const result = await applyAsCreator(session.user.id, session.user.email ?? '', parsed.data);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Creator application failed:', err);
    return NextResponse.json({ error: 'Could not submit your application. Please try again.' }, { status: 503 });
  }
}
