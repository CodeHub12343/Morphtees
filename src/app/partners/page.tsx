import type { Metadata } from 'next';
import { PartnersScreen } from '@/components/screens/PartnersScreen';
import { FOUNDING } from '@/lib/partnerships';
import { paidFoundingCount } from '@/lib/partnerships-store';

export const metadata: Metadata = {
  title: 'Creator & Brand Partnerships — MorphTees',
  description:
    'Design solar-active tees, publish them on MorphTees and earn commissions. Start free or choose a brand partnership package — from $99 to full-service brand development.',
};

export const dynamic = 'force-dynamic';

export default async function PartnersRoute() {
  // The founding promo applies only while it is active and under its cap. If the
  // database is unreachable the page still renders at regular prices — the
  // checkout route re-decides the price authoritatively either way.
  let founding = false;
  let remaining = 0;
  if (FOUNDING.active) {
    try {
      const paid = await paidFoundingCount();
      remaining = Math.max(0, FOUNDING.cap - paid);
      founding = remaining > 0;
    } catch {
      founding = false;
    }
  }

  return <PartnersScreen founding={founding} remaining={remaining} />;
}
