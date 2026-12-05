import { NextResponse, type NextRequest } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { printQuoteSchema } from '@/lib/validation/requests';
import { createPrintQuote } from '@/lib/requests';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * POST /api/print-quotes — submit a custom-printing quote request.
 * No price is calculated; the team returns a written quotation by email.
 */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 });
  }

  const parsed = printQuoteSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the form.', issues: parsed.error.issues },
      { status: 400 },
    );
  }

  try {
    const session = await getServerSession(authOptions);
    const result = await createPrintQuote(parsed.data, session?.user?.id ?? null);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error('Print quote failed:', err);
    return NextResponse.json(
      { error: 'Could not submit your request. Please try again.' },
      { status: 503 },
    );
  }
}
