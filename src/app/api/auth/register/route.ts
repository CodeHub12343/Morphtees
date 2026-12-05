import { NextResponse, type NextRequest } from 'next/server';
import { registerSchema } from '@/lib/validation/account';
import { registerUser } from '@/lib/accounts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/auth/register — create a customer account.
 * A more specific segment than the [...nextauth] catch-all, so it takes it over.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.' },
      { status: 400 },
    );
  }

  try {
    const result = await registerUser(parsed.data);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ user: result.user }, { status: 201 });
  } catch (err) {
    console.error('Register failed:', err);
    return NextResponse.json({ error: 'Could not create your account. Please try again.' }, { status: 503 });
  }
}
