import type { Metadata } from 'next';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { PortalDesktop } from '@/components/screens/PortalDesktop';
import { PortalMobile } from '@/components/screens/PortalMobile';

export const metadata: Metadata = {
  title: 'AI Creation Portal — MorphTees',
  description:
    'Describe the artwork you want and get clean, colorable line art, previewed on a tee. AI packs from $10, human designers from $20.',
};

export default function PortalRoute() {
  return (
    <>
      <DesktopView>
        <PortalDesktop />
      </DesktopView>
      <MobileView>
        <PortalMobile />
      </MobileView>
    </>
  );
}
