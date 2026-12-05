import { NextResponse } from 'next/server';
import { getThemes } from '@/lib/catalog';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** GET /api/themes — the theme keys used by the shop filter. */
export async function GET() {
  const themes = await getThemes();
  return NextResponse.json({ themes });
}
