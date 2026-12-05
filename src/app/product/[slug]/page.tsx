import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { ProductDesktop } from '@/components/screens/ProductDesktop';
import { ProductMobile } from '@/components/screens/ProductMobile';
import { getProduct, productDetail, products } from '@/data/products';

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const product = getProduct(params.slug);
  if (!product) return { title: 'Design not found — MorphTees' };
  return {
    title: `${product.name} — MorphTees`,
    description: productDetail(product),
  };
}

export default function ProductRoute({ params }: Params) {
  const product = getProduct(params.slug);
  if (!product) notFound();

  return (
    <>
      <DesktopView>
        <ProductDesktop product={product} />
      </DesktopView>
      <MobileView>
        <ProductMobile product={product} />
      </MobileView>
    </>
  );
}
