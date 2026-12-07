import { NextResponse, type NextRequest } from 'next/server';
import { acceptAgreementAndReserve } from '@/lib/manufacturing-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const REASONS: Record<string, { status: number; error: string }> = {
  not_found: { status: 404, error: 'Application not found. Check your reference.' },
  not_approved: { status: 403, error: 'This application has not been approved yet.' },
  closed: { status: 409, error: 'The exclusive partnership has already been secured.' },
  held: { status: 409, error: 'Another applicant is completing checkout right now. Please try again shortly.' },
};

/**
 * POST /api/manufacturing/agreement — accept the manufacturing agreement and
 * reserve the single exclusive checkout. Body: { applicationRef, acceptedName }.
 * Reserving is atomic (partial unique index); only one company can hold it.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const applicationRef = (body as { applicationRef?: unknown })?.applicationRef;
  const acceptedName = (body as { acceptedName?: unknown })?.acceptedName;
  if (typeof applicationRef !== 'string' || !applicationRef.trim()) {
    return NextResponse.json({ error: 'Missing application reference.' }, { status: 400 });
  }
  if (typeof acceptedName !== 'string' || acceptedName.trim().length < 2) {
    return NextResponse.json({ error: 'Enter the full name of the authorized signer.' }, { status: 400 });
  }

  const ip =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip') ||
    '';

  try {
    const result = await acceptAgreementAndReserve(applicationRef.trim(), acceptedName.trim(), ip);
    if (!result.ok) {
      const mapped = REASONS[result.reason];
      return NextResponse.json({ error: mapped.error, reason: result.reason }, { status: mapped.status });
    }
    return NextResponse.json({ partnerRef: result.partnerRef }, { status: 200 });
  } catch (err) {
    console.error('Agreement acceptance failed:', err);
    return NextResponse.json({ error: 'Could not record your acceptance. Please try again.' }, { status: 503 });
  }
}
