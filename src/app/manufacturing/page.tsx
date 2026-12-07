import type { Metadata } from 'next';
import { ManufacturingScreen } from '@/components/screens/ManufacturingScreen';
import { getExclusiveSlot } from '@/lib/manufacturing-store';

export const metadata: Metadata = {
  title: 'Exclusive Global Manufacturing & Shipping Partner — MorphTees',
  description:
    'One exclusive global manufacturing and shipping partner for the Morph Tees Kickstarter campaign, with a ten-year sponsorship package. Apply to become the partner.',
};

// The exclusive-slot state is read per request so the page closes itself the
// moment a partner is confirmed.
export const dynamic = 'force-dynamic';

export default async function ManufacturingRoute() {
  const slot = await getExclusiveSlot().catch(() => ({
    filled: false,
    reserved: false,
    partnerName: null,
    activatedAt: null,
  }));
  return <ManufacturingScreen slot={slot} />;
}
