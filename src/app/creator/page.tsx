import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getCreatorContext } from '@/lib/creators';
import { getCreatorEarnings, type CreatorEarnings } from '@/lib/creator-orders';
import { CreatorHubScreen } from '@/components/screens/CreatorHubScreen';

export const metadata: Metadata = { title: 'Creator hub — MorphTees' };
export const dynamic = 'force-dynamic';

const EMPTY_EARNINGS: CreatorEarnings = { shirtsSold: 0, earningsCents: 0, recent: [] };

export default async function CreatorRoute() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');

  const context = await getCreatorContext(session.user.id);
  const earnings =
    context.profile?.status === 'approved'
      ? await getCreatorEarnings(session.user.id).catch(() => EMPTY_EARNINGS)
      : EMPTY_EARNINGS;

  return (
    <CreatorHubScreen
      user={{ name: session.user.name, email: session.user.email }}
      context={context}
      earnings={earnings}
    />
  );
}
