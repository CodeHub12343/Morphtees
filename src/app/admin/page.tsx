import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAdminData } from '@/lib/admin';
import { AdminScreen } from '@/components/screens/AdminScreen';

export const metadata: Metadata = { title: 'Admin — MorphTees' };
export const dynamic = 'force-dynamic';

export default async function AdminRoute() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');
  if (session.user.role !== 'staff') notFound();

  const data = await getAdminData();

  return <AdminScreen user={{ name: session.user.name, email: session.user.email }} data={data} />;
}
