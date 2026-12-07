import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getCreatorContext } from '@/lib/creators';
import { getCreatorEarnings, type CreatorEarnings } from '@/lib/creator-orders';
import { getCreatorBalance, listPayouts } from '@/lib/payouts-store';
import { EMPTY_BALANCE, type CreatorBalance, type PayoutView } from '@/lib/payouts';
import { getReferralStats, EMPTY_REFERRALS, type ReferralStats } from '@/lib/referrals';
import { CreatorHubScreen } from '@/components/screens/CreatorHubScreen';

export const metadata: Metadata = { title: 'Creator hub — MorphTees' };
export const dynamic = 'force-dynamic';

const EMPTY_EARNINGS: CreatorEarnings = { shirtsSold: 0, earningsCents: 0, recent: [] };

export default async function CreatorRoute({
  searchParams,
}: {
  searchParams: { ref?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');

  const context = await getCreatorContext(session.user.id);
  const approved = context.profile?.status === 'approved';

  const [earnings, balance, payouts, referrals] = approved
    ? await Promise.all([
        getCreatorEarnings(session.user.id).catch(() => EMPTY_EARNINGS),
        getCreatorBalance(session.user.id).catch(() => EMPTY_BALANCE),
        listPayouts(session.user.id).catch(() => [] as PayoutView[]),
        getReferralStats(session.user.id, context.profile!.handle).catch(() => EMPTY_REFERRALS),
      ])
    : [EMPTY_EARNINGS, EMPTY_BALANCE, [] as PayoutView[], EMPTY_REFERRALS];

  return (
    <CreatorHubScreen
      user={{ name: session.user.name, email: session.user.email }}
      context={context}
      earnings={earnings}
      balance={balance as CreatorBalance}
      payouts={payouts as PayoutView[]}
      referrals={referrals as ReferralStats}
      refCode={typeof searchParams.ref === 'string' ? searchParams.ref.toLowerCase().slice(0, 32) : ''}
    />
  );
}
