import type { Metadata } from 'next';
import { ManufacturingAgreementScreen } from '@/components/screens/ManufacturingAgreementScreen';
import { getExclusiveSlot, getApplicationForAgreement } from '@/lib/manufacturing-store';

export const metadata: Metadata = {
  title: 'Exclusive manufacturing agreement — MorphTees',
  robots: { index: false },
};

export const dynamic = 'force-dynamic';

export default async function ManufacturingAgreementRoute({
  searchParams,
}: {
  searchParams: { ref?: string };
}) {
  const refParam = (searchParams.ref ?? '').trim();
  const [slot, application] = await Promise.all([
    getExclusiveSlot().catch(() => ({ filled: false, reserved: false, partnerName: null, activatedAt: null })),
    refParam ? getApplicationForAgreement(refParam).catch(() => null) : Promise.resolve(null),
  ]);
  return <ManufacturingAgreementScreen slot={slot} application={application} refParam={refParam} />;
}
