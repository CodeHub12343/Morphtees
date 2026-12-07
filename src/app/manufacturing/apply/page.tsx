import type { Metadata } from 'next';
import { ManufacturingApplyScreen } from '@/components/screens/ManufacturingApplyScreen';
import { getExclusiveSlot } from '@/lib/manufacturing-store';

export const metadata: Metadata = {
  title: 'Apply — Exclusive Manufacturing Partner — MorphTees',
  description:
    'Apply to become the single exclusive global manufacturing and shipping partner for the Morph Tees Kickstarter campaign.',
};

export const dynamic = 'force-dynamic';

export default async function ManufacturingApplyRoute() {
  const slot = await getExclusiveSlot().catch(() => ({
    filled: false,
    reserved: false,
    partnerName: null,
    activatedAt: null,
  }));
  return <ManufacturingApplyScreen slot={slot} />;
}
