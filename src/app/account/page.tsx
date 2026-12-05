import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAccountSummary } from '@/lib/accounts';
import { AccountScreen } from '@/components/screens/AccountScreen';

export const metadata: Metadata = { title: 'Your account — MorphTees' };
export const dynamic = 'force-dynamic';

export default async function AccountRoute() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');

  const summary = await getAccountSummary(session.user.id, session.user.email ?? '');

  return (
    <AccountScreen
      user={{ name: session.user.name, email: session.user.email }}
      summary={summary}
    />
  );
}
