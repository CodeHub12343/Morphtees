import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { investorInquirySchema } from '@/lib/validation/manufacturing';
import { createInvestorInquiry } from '@/lib/manufacturing-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/investors — submit a strategic investor inquiry. A contact message
 * only: no payment is taken and no securities are offered through this portal.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = investorInquirySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const result = await createInvestorInquiry(parsed.data, session?.user?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Investor inquiry failed:', err);
    return NextResponse.json(
      { error: 'Could not submit your inquiry. Please try again.' },
      { status: 503 },
    );
  }
}
