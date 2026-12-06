import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getStorefront } from '@/lib/creators';
import { CreatorStoreScreen } from '@/components/screens/CreatorStoreScreen';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: { handle: string };
}): Promise<Metadata> {
  const storefront = await getStorefront(params.handle);
  if (!storefront) return { title: 'Creator not found — MorphTees' };
  return {
    title: `${storefront.profile.displayName} — MorphTees creator`,
    description: storefront.profile.bio || `Solar-active designs by ${storefront.profile.displayName} on MorphTees.`,
  };
}

export default async function CreatorStoreRoute({ params }: { params: { handle: string } }) {
  const storefront = await getStorefront(params.handle);
  if (!storefront) notFound();

  return <CreatorStoreScreen storefront={storefront} />;
}
