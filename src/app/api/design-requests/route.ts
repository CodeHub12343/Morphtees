import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { designRequestSchema } from '@/lib/validation/requests';
import { createDesignRequest } from '@/lib/requests';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/design-requests — save an AI Creation Portal brief.
 * No image is generated; this captures what the customer described.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = designRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const result = await createDesignRequest(parsed.data, session?.user?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Design request failed:', err);
    return NextResponse.json({ error: 'Could not save your brief. Please try again.' }, { status: 503 });
  }
}
