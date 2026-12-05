import type { Metadata } from 'next';
import { AboutDesktop } from '@/components/screens/AboutDesktop';
import { AboutMobile } from '@/components/screens/AboutMobile';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Page } from '@/components/ui/primitives';

export const metadata: Metadata = {
  title: 'About MorphTees — Creative Design Networks',
  description:
    'Why MorphTees exists, and how the solar-active ink works: printed during manufacture around the line art, never inside it, while your permanent marker coloring stays put.',
};

export default function AboutPage() {
  return (
    <Page>
      <DesktopView>
        <AboutDesktop />
      </DesktopView>
      <MobileView>
        <AboutMobile />
      </MobileView>
    </Page>
  );
}
