import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutResultScreen } from '@/components/screens/CheckoutResultScreen';

export const metadata: Metadata = { title: 'Payment received — MorphTees' };

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutResultScreen variant="success" />
    </Suspense>
  );
}
