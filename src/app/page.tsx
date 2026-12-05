import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { HomeDesktop } from '@/components/screens/HomeDesktop';
import { HomeMobile } from '@/components/screens/HomeMobile';

export default function HomeRoute() {
  return (
    <>
      <DesktopView>
        <HomeDesktop />
      </DesktopView>
      <MobileView>
        <HomeMobile />
      </MobileView>
    </>
  );
}
