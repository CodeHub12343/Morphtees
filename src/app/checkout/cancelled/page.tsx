import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CheckoutResultScreen } from '@/components/screens/CheckoutResultScreen';

export const metadata: Metadata = { title: 'Checkout cancelled — MorphTees' };

export default function CheckoutCancelledPage() {
  return (
    <Suspense fallback={null}>
      <CheckoutResultScreen variant="cancelled" />
    </Suspense>
  );
}
