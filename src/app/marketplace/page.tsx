import type { Metadata } from 'next';
import { MarketplaceScreen } from '@/components/screens/MarketplaceScreen';
import { getAllApprovedDesigns } from '@/lib/creators';

export const metadata: Metadata = {
  title: 'Creator marketplace — MorphTees',
  description:
    'Original solar-active tee designs from independent MorphTees creators. Every purchase supports the artist who made it.',
};

export const dynamic = 'force-dynamic';

export default async function MarketplaceRoute() {
  const designs = await getAllApprovedDesigns().catch(() => []);
  return <MarketplaceScreen designs={designs} />;
}
