import type { Metadata } from 'next';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { CustomPrintDesktop } from '@/components/screens/CustomPrintDesktop';
import { CustomPrintMobile } from '@/components/screens/CustomPrintMobile';

export const metadata: Metadata = {
  title: 'Custom printing & quote request — MorphTees',
  description:
    'Send us your artwork, choose a style, quantity and size split, and our team returns a written quotation. Nothing is priced automatically.',
};

export default function CustomPrintRoute() {
  return (
    <>
      <DesktopView>
        <CustomPrintDesktop />
      </DesktopView>
      <MobileView>
        <CustomPrintMobile />
      </MobileView>
    </>
  );
}
