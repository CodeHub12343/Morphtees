import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { StylePage } from '@/components/screens/StylePage';
import { getStyle, styles } from '@/data/styles';

type Params = { params: { slug: string } };

export function generateStaticParams() {
  return styles.map((s) => ({ slug: s.slug }));
}

export function generateMetadata({ params }: Params): Metadata {
  const style = getStyle(params.slug);
  if (!style) return { title: 'Style not found — MorphTees' };
  return { title: `${style.title} — MorphTees`, description: style.tagline };
}

export default function StyleRoute({ params }: Params) {
  const style = getStyle(params.slug);
  if (!style) notFound();
  return <StylePage style={style} />;
}
