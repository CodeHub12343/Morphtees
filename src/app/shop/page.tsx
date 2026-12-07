import type { Metadata } from 'next';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { ShopDesktop } from '@/components/screens/ShopDesktop';
import { ShopMobile } from '@/components/screens/ShopMobile';
import { getAllApprovedDesigns } from '@/lib/creators';

export const metadata: Metadata = {
  title: 'Shop 20 designs — MorphTees',
  description:
    'Twenty original line-art designs across space, wildlife, dinosaurs, fantasy, ocean and more, plus original designs from independent MorphTees creators.',
};

// Creator designs come from Mongo per request; never let the backend take the
// shop down — fall back to the static catalogue alone if the query fails.
export const dynamic = 'force-dynamic';

export default async function ShopRoute() {
  const creatorDesigns = await getAllApprovedDesigns().catch(() => []);
  return (
    <>
      <DesktopView>
        <ShopDesktop creatorDesigns={creatorDesigns} />
      </DesktopView>
      <MobileView>
        <ShopMobile creatorDesigns={creatorDesigns} />
      </MobileView>
    </>
  );
}
