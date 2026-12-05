import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAccountSummary } from '@/lib/accounts';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/account — the signed-in user's orders and requests. 401 if signed out. */
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: 'Not signed in' }, { status: 401 });
  }
  try {
    const summary = await getAccountSummary(session.user.id, session.user.email ?? '');
    return NextResponse.json({
      user: { name: session.user.name, email: session.user.email, role: session.user.role },
      summary,
    });
  } catch (err) {
    console.error('Account summary failed:', err);
    return NextResponse.json({ error: 'Could not load your account.' }, { status: 503 });
  }
}
