import type { Metadata } from 'next';
import { CartDesktop } from '@/components/screens/CartDesktop';
import { CartMobile } from '@/components/screens/CartMobile';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Page } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'Cart & pre-order checkout — MorphTees',
  description:
    'Review your solar-active color art kits, add delivery details and place a pre-order. Pricing, shipping and tax are confirmed by email before anything is charged.',
};

export default function CartPage() {
  return (
    <Page>
      <DesktopView>
        <CartDesktop />
      </DesktopView>
      <MobileView>
        <CartMobile />
      </MobileView>
    </Page>
  );
}
