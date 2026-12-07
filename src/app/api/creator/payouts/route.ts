import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { requestPayout } from '@/lib/payouts-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** POST /api/creator/payouts — request a withdrawal of the available balance. */
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });
  }

  try {
    const result = await requestPayout(session.user.id);
    if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Payout request failed:', err);
    return NextResponse.json(
      { error: 'Could not submit your payout request. Please try again.' },
      { status: 503 },
    );
  }
}
