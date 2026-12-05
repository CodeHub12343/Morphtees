import type { Metadata } from 'next';
import { AuthScreen } from '@/components/screens/AuthScreen';

export const metadata: Metadata = { title: 'Create an account — MorphTees' };

export default function SignUpRoute() {
  return <AuthScreen mode="sign-up" />;
}
