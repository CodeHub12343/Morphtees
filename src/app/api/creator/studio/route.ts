import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { designDraftSchema, designSubmissionSchema } from '@/lib/validation/creator';
import { saveDesignDraft, submitStudioDesign } from '@/lib/creators';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/creator/studio — save a draft or submit a design from Creator Studio.
 * Body: { action: 'save' | 'submit', ref?: string, ...designFields }.
 * Drafts validate loosely; submissions validate strictly.
 */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const action = body.action === 'submit' ? 'submit' : 'save';
  const ref = typeof body.ref === 'string' && body.ref ? body.ref : undefined;

  try {
    if (action === 'submit') {
      const parsed = designSubmissionSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: parsed.error.issues[0]?.message ?? 'Please check the form.' },
          { status: 400 },
        );
      }
      const result = await submitStudioDesign(session.user.id, parsed.data, ref);
      if (!result.ok) return NextResponse.json({ error: result.error }, { status: 403 });
      return NextResponse.json({ ...result, submitted: true }, { status: 201 });
    }

    const parsed = designDraftSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Please check the form.' },
        { status: 400 },
      );
    }
    const result = await saveDesignDraft(session.user.id, parsed.data, ref);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 403 });
    return NextResponse.json({ ...result, submitted: false }, { status: 201 });
  } catch (err) {
    console.error('Studio save/submit failed:', err);
    return NextResponse.json({ error: 'Could not save right now. Please try again.' }, { status: 503 });
  }
}
