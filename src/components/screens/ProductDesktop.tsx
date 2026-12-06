'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { ConceptSheet } from '@/components/art/ConceptSheet';
import { ArtPhoto, TeePhoto, TeeSwap } from '@/components/art/TeePhoto';
import type { ProductView } from '@/data/products';
import {
  Body,
  Card,
  Grid,
  H2,
  H3,
  Note,
  PrimaryButton,
  Section,
  Tag,
} from '@/components/ui/primitives';
import { addOns, kits, preorderNote, routes, sizes } from '@/data/site';
import { productDetail, relatedTo, type Product } from '@/data/products';
import { addToCart, makeLineId } from '@/lib/client/cart-store';

/* ------------------------------------------------------------- the views */

const VIEWS = [
  {
    id: 'lineart',
    label: 'Line art only',
    alt: (n: string) => `Uncolored ${n} line art on a white tee`,
    note:
      'Ready to color. This is how the tee arrives: bold outlines, no color, solar ink resting invisibly in the background.',
  },
  {
    id: 'indoor',
    label: 'Colored indoors',
    alt: (n: string) => `${n} line art colored with markers, indoors`,
    note:
      'Colored inside the lines with permanent fabric markers. Indoors the surrounding solar ink stays near-invisible.',
  },
  {
    id: 'sun',
    label: 'In sunlight',
    alt: (n: string) => `${n} tee in sunlight with activated solar background`,
    note:
      'In daylight the solar ink around the drawing turns vivid. Your marker colors are unchanged — only the background shifts.',
  },
  {
    id: 'detail',
    label: 'Artwork detail',
    alt: (n: string) => `Close detail of the ${n} illustration`,
    note:
      'Close-up of the line weight. Open shapes and generous spacing make the design easy to color neatly.',
  },
] as const;

/** Which rendered view belongs to each tab on this page. */
const PHOTO: Record<string, ProductView> = {
  lineart: 'lineart',
  indoor: 'marker',
  sun: 'full',
};

/* ------------------------------------------------------------- styled */

const Crumbs = styled.nav`
  padding: 18px var(--gutter);
  font-size: 14px;
  color: ${({ theme }) => theme.colors.muted};

  ${mq.tablet} {
    padding: 14px 28px;
  }
`;

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  padding: 8px var(--gutter) 56px;
  align-items: flex-start;

  ${mq.tablet} {
    padding: 8px 28px 40px;
    gap: 28px;
  }
`;

const Gallery = styled.div`
  flex: 1 1 480px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Stage = styled.div<{ $bg: string }>`
  border-radius: 24px;
  padding: 32px;
  background: ${({ $bg }) => $bg};
  display: flex;
  justify-content: center;
  border: 1px solid ${({ theme }) => theme.colors.border};
  transition: background 0.3s ease;
`;

const ViewButtons = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const ViewButton = styled.button<{ $active: boolean }>`
  flex: 1 1 150px;
  min-height: 44px;
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 600;
`;

const Buy = styled.div`
  flex: 1 1 400px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const Title = styled.h1`
  font-size: 40px;
  letter-spacing: -1px;

  ${mq.tablet} {
    font-size: 32px;
  }
`;

const PriceRow = styled.p`
  display: flex;
  align-items: baseline;
  gap: 12px;

  strong {
    font-size: 30px;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
  span {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const FieldTitle = styled.h2`
  font-size: 15px;
  margin-bottom: 10px;
`;

const KitButton = styled.button<{ $active: boolean }>`
  text-align: left;
  min-height: 44px;
  padding: 14px 16px;
  border-radius: 14px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.magenta : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#FFF1F8' : '#FFFFFF')};
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: center;
  font-size: 15px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`;

const SizeButton = styled.button<{ $active: boolean }>`
  min-width: 56px;
  min-height: 44px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 600;
`;

const CheckRow = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  min-height: 32px;

  input {
    width: 18px;
    height: 18px;
  }
`;

const Stepper = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 12px;
  overflow: hidden;

  button {
    width: 46px;
    height: 46px;
    border: none;
    background: ${({ theme }) => theme.colors.white};
    font-size: 19px;
  }
  span {
    width: 46px;
    text-align: center;
    font-size: 16px;
    font-weight: 600;
  }
`;

const IncludedBox = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  padding: 22px;
  background: ${({ theme }) => theme.colors.surface};

  ul {
    margin: 0;
    padding-left: 20px;
    font-size: 15px;
    line-height: 1.85;
    color: #4a4466;
    list-style: disc;
  }
`;

const RelatedCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const RelThumb = styled.div<{ $bg: string }>`
  background: ${({ $bg }) => $bg};
  padding: 16px;
  display: flex;
  justify-content: center;
`;

export function ProductDesktop({ product }: { product: Product }) {
  const router = useRouter();
  const [view, setView] = useState<string>('sun');
  const [kit, setKit] = useState(kits[0].name);
  const [size, setSize] = useState('Youth M');
  const [qty, setQty] = useState(1);
  const [extras, setExtras] = useState<string[]>([]);

  const current = VIEWS.find((v) => v.id === view)!;
  const sun = view === 'sun';
  const activeKit = kits.find((k) => k.name === kit)!;
  const related = relatedTo(product);

  const toggleExtra = (id: string) =>
    setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  // Capture the real selection into the cart, then go to the cart to check out.
  const addAndGoToCart = () => {
    const selected = addOns.filter((a) => extras.includes(a.id));
    const addon = selected.reduce((s, a) => s + a.amount, 0);
    const extrasText = selected.length ? selected.map((a) => a.label).join(', ') : 'No add-ons';
    const inStock = product.availability === 'In stock';
    addToCart(
      {
        id: makeLineId({ slug: product.slug, style: activeKit.name, size, extras: extrasText }),
        slug: product.slug,
        name: product.name,
        style: activeKit.name,
        shortStyle: activeKit.name,
        size,
        unit: activeKit.amount,
        addon,
        addonLabel: selected.map((a) => a.label).join(' + '),
        extras: extrasText,
        bg: product.bg,
        c1: product.c1,
        badge: inStock ? 'IN STOCK' : 'PRE-ORDER',
        badgeBg: inStock ? '#E4FBF0' : '#FFF1D6',
        badgeColor: inStock ? '#1F7A5A' : '#8A5A00',
      },
      qty,
    );
    router.push(routes.cart);
  };

  return (
    <>
      <SiteHeader active={routes.shop} showCta={false} />

      <Crumbs aria-label="Breadcrumb">
        <Link href={routes.home}>Home</Link> / <Link href={routes.shop}>Shop</Link> /{' '}
        <span>{product.name}</span>
      </Crumbs>

      <Layout>
        <Gallery>
          <Stage $bg={sun ? '#140F36' : '#F6F5FB'}>
            {view === 'detail' ? (
              <ArtPhoto slug={product.slug} name={product.name} width={420} />
            ) : (
              <TeePhoto
                slug={product.slug}
                name={product.name}
                v={PHOTO[view]}
                width={380}
                priority
              />
            )}
          </Stage>
          <ViewButtons role="tablist" aria-label="Product views">
            {VIEWS.map((v) => (
              <ViewButton
                key={v.id}
                type="button"
                role="tab"
                aria-selected={v.id === view}
                $active={v.id === view}
                onClick={() => setView(v.id)}
              >
                {v.label}
              </ViewButton>
            ))}
          </ViewButtons>
          <Body $size="14px">{current.note}</Body>
          <ConceptSheet slug={product.slug} name={product.name} />
        </Gallery>

        <Buy>
          <Tag $bg="#F1EDFF" $color="#5B21B6">
            {product.theme}
          </Tag>
          <Title>{product.name}</Title>
          <Body $size="17px">{productDetail(product)}</Body>
          <PriceRow>
            <strong>{activeKit.price}</strong>
            <span>Proposed retail price · pre-order</span>
          </PriceRow>

          <div>
            <FieldTitle>Choose your style</FieldTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {kits.map((k) => (
                <KitButton
                  key={k.name}
                  type="button"
                  aria-pressed={k.name === kit}
                  $active={k.name === kit}
                  onClick={() => setKit(k.name)}
                >
                  <span>{k.name}</span>
                  <span>{k.price}</span>
                </KitButton>
              ))}
            </div>
          </div>

          <div>
            <FieldTitle>Size</FieldTitle>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
              {sizes.map((s) => (
                <SizeButton
                  key={s}
                  type="button"
                  aria-pressed={s === size}
                  $active={s === size}
                  onClick={() => setSize(s)}
                >
                  {s}
                </SizeButton>
              ))}
            </div>
          </div>

          <div>
            <FieldTitle>Add-ons</FieldTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {addOns.map((a) => (
                <CheckRow key={a.id}>
                  <input
                    type="checkbox"
                    checked={extras.includes(a.id)}
                    onChange={() => toggleExtra(a.id)}
                  />
                  {a.label} ({a.price})
                </CheckRow>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
            <Stepper>
              <button type="button" aria-label="Decrease quantity" onClick={() => setQty((n) => Math.max(1, n - 1))}>
                −
              </button>
              <span aria-live="polite">{qty}</span>
              <button type="button" aria-label="Increase quantity" onClick={() => setQty((n) => n + 1)}>
                +
              </button>
            </Stepper>
            <PrimaryButton type="button" onClick={addAndGoToCart} style={{ flex: '1 1 220px' }}>
              Pre-order this kit
            </PrimaryButton>
          </div>
          <Note>Pre-order item. {preorderNote}</Note>

          <IncludedBox>
            <H3 as="h2" $size="17px" style={{ marginBottom: 10 }}>
              What&apos;s included
            </H3>
            <ul>
              <li>One cotton tee with pre-printed {product.name} line art</li>
              <li>Solar-reactive ink printed around the illustration (solar styles only)</li>
              <li>Design printed within a single front panel on the chest — not the whole shirt</li>
              <li>Set of permanent fabric markers</li>
              <li>Coloring and care instructions</li>
            </ul>
          </IncludedBox>
        </Buy>
      </Layout>

      <Section $pad="0 var(--gutter) 56px">
        <Grid $cols={3} $gap="20px">
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              How the solar ink behaves
            </H3>
            <Body>
              Photochromic ink is screen-printed around the illustration at manufacture, inside the
              front print panel — not across the whole shirt. UV light in daylight switches it on;
              indoors it fades back to near-invisible. It is never printed inside the line art, so
              your colors always read clearly.
            </Body>
          </Card>
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              About the markers
            </H3>
            <Body>
              Permanent, fabric-safe, non-toxic markers in twelve colors. They are what you color the
              drawing with — they are not solar ink, and they do not change in sunlight.
            </Body>
          </Card>
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              Care
            </H3>
            <Body>
              Let the ink dry fully before wearing. Machine wash cold, inside out, tumble dry low.
              Both the printed art and your coloring are made to last through regular washing.
            </Body>
          </Card>
        </Grid>
      </Section>

      <Section $pad="0 var(--gutter) 64px">
        <H2 style={{ fontSize: 28, marginBottom: 20 }}>You may also like</H2>
        <Grid $cols={4} $tablet={3} $mobile={2} $gap="20px">
          {related.map((r) => (
            <RelatedCard key={r.slug}>
              <RelThumb $bg={r.bg}>
                <TeeSwap slug={r.slug} name={r.name} width={150} tag={false} />
              </RelThumb>
              <div style={{ padding: '14px 16px 18px', display: 'flex', flexDirection: 'column', gap: 5, flexGrow: 1 }}>
                <H3 $size="16px">{r.name}</H3>
                <Body $size="13px">{r.theme.toLowerCase()}</Body>
                <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ fontSize: 15 }}>{r.price}</strong>
                  <Link href={routes.product(r.slug)} style={{ fontSize: 13, fontWeight: 600 }}>
                    View
                  </Link>
                </div>
              </div>
            </RelatedCard>
          ))}
        </Grid>
      </Section>

      <SiteFooter />
    </>
  );
}
