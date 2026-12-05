import type { Metadata } from 'next';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { ShopDesktop } from '@/components/screens/ShopDesktop';
import { ShopMobile } from '@/components/screens/ShopMobile';

export const metadata: Metadata = {
  title: 'Shop 20 designs — MorphTees',
  description:
    'Twenty original line-art designs across space, wildlife, dinosaurs, fantasy, ocean and more.',
};

export default function ShopRoute() {
  return (
    <>
      <DesktopView>
        <ShopDesktop />
      </DesktopView>
      <MobileView>
        <ShopMobile />
      </MobileView>
    </>
  );
}
