import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { manufacturingApplicationSchema } from '@/lib/validation/manufacturing';
import { createManufacturingApplication } from '@/lib/manufacturing-store';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/manufacturing/apply — submit a manufacturing-partner application.
 * Refused with 409 once the single exclusive position is filled.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = manufacturingApplicationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const result = await createManufacturingApplication(parsed.data, session?.user?.id ?? null);
    if ('closed' in result) {
      return NextResponse.json(
        { error: 'The exclusive partnership has been secured — applications are closed.' },
        { status: 409 },
      );
    }
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Manufacturing application failed:', err);
    return NextResponse.json(
      { error: 'Could not submit your application. Please try again.' },
      { status: 503 },
    );
  }
}
