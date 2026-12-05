import { NextResponse } from 'next/server';
import { getStaffSession, updateSubmissionStatus, STATUS_OPTIONS } from '@/lib/admin';
import type { SubmissionResource } from '@/lib/admin';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * PATCH /api/admin/submissions/:resource/:reference — set a submission's status.
 * Staff only; anyone else gets 404 so the surface stays invisible.
 */
export async function PATCH(
  req: Request,
  { params }: { params: { resource: string; reference: string } },
) {
  const session = await getStaffSession();
  if (!session) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const resource = params.resource as SubmissionResource;
  if (!(resource in STATUS_OPTIONS)) {
    return NextResponse.json({ error: 'Unknown resource' }, { status: 404 });
  }

  let body: { status?: unknown };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  if (typeof body.status !== 'string') {
    return NextResponse.json({ error: 'status is required' }, { status: 400 });
  }

  try {
    const result = await updateSubmissionStatus(resource, params.reference, body.status);
    if (!result.ok) {
      const code = result.error === 'Not found.' ? 404 : 400;
      return NextResponse.json({ error: result.error }, { status: code });
    }
    return NextResponse.json({ ok: true, status: result.status });
  } catch (err) {
    console.error('Admin status update failed:', err);
    return NextResponse.json({ error: 'Could not update.' }, { status: 503 });
  }
}
