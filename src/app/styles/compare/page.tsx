import type { Metadata } from 'next';
import { ComparePage } from '@/components/screens/ComparePage';

export const metadata: Metadata = {
  title: 'Compare the five T-shirt styles — MorphTees',
  description:
    'Only two things change between MorphTees styles: what is printed on the shirt, and which markers come in the box.',
};

export default function CompareRoute() {
  return <ComparePage />;
}
