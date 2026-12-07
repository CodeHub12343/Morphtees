import type { Metadata } from 'next';
import { InvestorScreen } from '@/components/screens/InvestorScreen';

export const metadata: Metadata = {
  title: 'Investor inquiry — MorphTees',
  description:
    'Submit a strategic investment inquiry for Morph Tees. A contact form only — no payment is taken and no securities are offered.',
};

export default function InvestorRoute() {
  return <InvestorScreen />;
}
