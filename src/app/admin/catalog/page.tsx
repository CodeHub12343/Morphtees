import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/lib/auth';
import { getAdminProducts } from '@/lib/admin';
import { AdminCatalogScreen } from '@/components/screens/AdminCatalogScreen';

export const metadata: Metadata = { title: 'Catalog — Admin — MorphTees' };
export const dynamic = 'force-dynamic';

export default async function AdminCatalogRoute() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/account/sign-in');
  if (session.user.role !== 'staff') notFound();

  const products = await getAdminProducts();

  return <AdminCatalogScreen products={products} />;
}
