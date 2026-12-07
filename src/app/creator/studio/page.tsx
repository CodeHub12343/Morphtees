import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getCreatorContext, getDraftForEdit } from '@/lib/creators';
import { StudioScreen } from '@/components/screens/StudioScreen';

export const metadata: Metadata = { title: 'Creator Studio — MorphTees' };
export const dynamic = 'force-dynamic';

export default async function StudioRoute({
  searchParams,
}: {
  searchParams: { draft?: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');

  const context = await getCreatorContext(session.user.id);
  // Only approved creators can use the studio; others go back to the hub to apply.
  if (!context.profile || context.profile.status !== 'approved') redirect('/creator');

  const draftRef = typeof searchParams.draft === 'string' ? searchParams.draft : '';
  const initial = draftRef ? await getDraftForEdit(session.user.id, draftRef) : null;

  return (
    <StudioScreen
      handle={context.profile.handle}
      initial={initial}
      draftRef={initial ? draftRef : ''}
    />
  );
}
