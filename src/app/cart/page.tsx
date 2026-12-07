import type { Metadata } from 'next';
import { CartPrelaunch } from '@/components/screens/CartPrelaunch';

export const metadata: Metadata = {
  title: 'Launching on Kickstarter — MorphTees',
  description:
    'MorphTees solar-active color kits are launching on Kickstarter. Back the campaign to claim early-bird rewards — checkout opens when we launch.',
};

export default function CartPage() {
  return <CartPrelaunch />;
}
