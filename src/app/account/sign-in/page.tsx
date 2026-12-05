import type { Metadata } from 'next';
import { AuthScreen } from '@/components/screens/AuthScreen';

export const metadata: Metadata = { title: 'Sign in — MorphTees' };

export default function SignInRoute() {
  return <AuthScreen mode="sign-in" />;
}
