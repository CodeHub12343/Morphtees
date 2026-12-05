import type { Metadata } from 'next';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { SupportDesktop } from '@/components/screens/SupportDesktop';
import { SupportMobile } from '@/components/screens/SupportMobile';

export const metadata: Metadata = {
  title: 'Support & design assistance — MorphTees',
  description:
    'Send our designers your idea, attach references, and pick the kind of help you want. We reply with concepts you approve before printing.',
};

export default function SupportRoute() {
  return (
    <>
      <DesktopView>
        <SupportDesktop />
      </DesktopView>
      <MobileView>
        <SupportMobile />
      </MobileView>
    </>
  );
}
