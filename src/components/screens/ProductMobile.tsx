'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { MobileFooter, MobileSubHeader } from '@/components/layout/MobileChrome';
import { ConceptSheet } from '@/components/art/ConceptSheet';
import { ArtPhoto, TeePhoto, TeeSwap } from '@/components/art/TeePhoto';
import type { ProductView } from '@/data/products';
import { Rail, Sheet, StickyBar } from '@/components/ui/primitives';
import { addOns, routes, sizes } from '@/data/site';
import { relatedTo, type Product } from '@/data/products';
import { addToCart, makeLineId } from '@/lib/client/cart-store';

const VIEWS = [
  {
    id: 'lineart',
    label: 'Line art',
    badge: 'READY TO COLOR',
    alt: (n: string) => `Uncolored ${n} line art on a white tee`,
    note: 'This is how it arrives: bold, open outlines with the solar ink resting invisibly in the background.',
  },
  {
    id: 'indoor',
    label: 'Indoors',
    badge: 'INDOORS',
    alt: (n: string) => `${n} line art colored with markers, indoors`,
    note: 'Colored inside the lines with permanent fabric markers. Indoors the surrounding solar ink stays near-invisible.',
  },
  {
    id: 'sun',
    label: 'In sunlight',
    badge: 'IN SUNLIGHT',
    alt: (n: string) => `${n} tee in sunlight with the solar background activated`,
    note: 'Daylight turns the background around the drawing vivid. Your marker colors are unchanged.',
  },
  {
    id: 'detail',
    label: 'Detail',
    badge: 'ARTWORK DETAIL',
    alt: (n: string) => `Close detail of the ${n} illustration`,
    note: 'Open shapes and generous line spacing make the design easy to color neatly, even for small hands.',
  },
] as const;

/** Which rendered view belongs to each tab on this page. */
const PHOTO: Record<string, ProductView> = {
  lineart: 'lineart',
  indoor: 'marker',
  sun: 'full',
};


const MOBILE_KITS = [
  { num: 'STYLE 01', name: 'Solar Active Color Art Kit', body: 'Printed solar background + permanent markers.', price: '$69.99' },
  { num: 'STYLE 02', name: 'Classic Color Art Tee', body: 'Line art + permanent markers, no solar ink.', price: '$39.99' },
  { num: 'STYLE 03', name: 'Premium Four-Color Solar Art Kit', body: 'Four solar colors + premium marker set.', price: '$79.99' },
];

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.white};
`;

const Stage = styled.div<{ $bg: string }>`
  background: ${({ $bg }) => $bg};
  padding: 0 0 30px;
  position: relative;
  transition: background 0.3s ease;
`;

const StageArt = styled.div`
  display: flex;
  justify-content: center;
  padding: 4px 0 10px;
  position: relative;
`;

const StageBadge = styled.span<{ $bg: string; $fg: string }>`
  position: absolute;
  left: 18px;
  top: 0;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bg }) => $bg};
  color: ${({ $fg }) => $fg};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

const ViewRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 0 18px 4px;
  scrollbar-width: none;
`;

const ViewChip = styled.button<{ $active: boolean; $sun: boolean }>`
  flex: 0 0 auto;
  min-height: 44px;
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-size: 13px;
  font-weight: 600;
  background: ${({ $active, $sun, theme }) =>
    $active ? ($sun ? theme.colors.white : theme.colors.ink) : 'transparent'};
  color: ${({ $active, $sun, theme }) =>
    $active
      ? $sun
        ? theme.colors.ink
        : theme.colors.white
      : $sun
        ? theme.colors.lavender
        : theme.colors.muted};
  border: 1px solid
    ${({ $active, $sun, theme }) =>
      $active ? ($sun ? theme.colors.white : theme.colors.ink) : $sun ? '#3A3560' : theme.colors.borderStrong};
`;

const SheetBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
  margin-top: -20px;
  padding-top: 22px;
  padding-bottom: 0;
`;

const TitleRow = styled.div`
  display: flex;
  gap: 12px;
  align-items: flex-start;
  justify-content: space-between;

  h1 {
    font-size: 30px;
    letter-spacing: -0.8px;
    margin-top: 4px;
    line-height: 1.05;
  }
`;

const Facts = styled.section`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
`;

const Fact = styled.div<{ $tint: string }>`
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $tint }) => $tint};
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 5px;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-weight: 700;
    font-size: 13px;
    line-height: 1.2;
  }
  span {
    font-size: 11px;
    line-height: 1.4;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const KitCard = styled.button<{ $active: boolean }>`
  width: 188px;
  text-align: left;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.xl};
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.magenta : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#FFF1F8' : '#FFFFFF')};
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 44px;
`;

const KitTop = styled.span`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;

  > span:first-child {
    font-size: 11px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.dim};
    letter-spacing: 0.3px;
  }
`;

const Dot = styled.span<{ $on: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 999px;
  border: 2px solid ${({ $on, theme }) => ($on ? theme.colors.magenta : theme.colors.borderStrong)};
  background: ${({ $on, theme }) => ($on ? theme.colors.magenta : 'transparent')};
`;

const SizeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
`;

const SizeButton = styled.button<{ $active: boolean }>`
  min-height: 48px;
  border-radius: 14px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.border)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 13px;
  font-weight: 700;
`;

const AddonRow = styled.label`
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 48px;
  padding: 0 14px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 14px;

  input {
    width: 20px;
    height: 20px;
    flex: 0 0 auto;
  }
  span {
    flex: 1 1 0;
    min-width: 0;
  }
`;

const BoxCard = styled.section`
  border-radius: 24px;
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  h2 {
    font-size: 19px;
    letter-spacing: -0.3px;
  }
  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.lavenderDim};
  }
`;

const BoxGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
`;

const BoxItem = styled.div<{ $tint: string }>`
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.deepPanel};
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  > span:first-child {
    width: 26px;
    height: 26px;
    border-radius: 9px;
    background: ${({ $tint }) => $tint};
  }
  > span:last-child {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.3;
  }
`;

const RelCard = styled(Link)<{ $bg: string }>`
  width: 150px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ $bg }) => $bg};
  text-decoration: none;
  color: ${({ theme }) => theme.colors.ink};
  display: flex;
  flex-direction: column;
  overflow: hidden;

  &:hover {
    text-decoration: none;
  }
`;

const RelMeta = styled.span`
  background: ${({ theme }) => theme.colors.white};
  margin: 0 8px 8px;
  border-radius: 13px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const BuyBar = styled(StickyBar)`
  gap: 12px;
`;

const BarMeta = styled.div`
  flex: 0 0 auto;

  span {
    display: block;
    font-size: 11px;
    color: ${({ theme }) => theme.colors.dim};
    max-width: 118px;
    line-height: 1.3;
  }
  strong {
    display: block;
    font-size: 19px;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
`;

const BarCta = styled(Link)`
  flex: 1 1 0;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 700;
  font-size: 16px;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const INCLUDED = [
  { tint: '#C4B5FD', title: 'Printed line-art tee' },
  { tint: '#FDE68A', title: 'Solar ink background' },
  { tint: '#F9A8D4', title: '12 permanent markers' },
  { tint: '#5EEAD4', title: 'Coloring & care card' },
];

export function ProductMobile({ product }: { product: Product }) {
  const [view, setView] = useState<string>('sun');
  const [kit, setKit] = useState(MOBILE_KITS[0].name);
  const [size, setSize] = useState('Youth M');
  const [extras, setExtras] = useState<string[]>([]);

  const current = VIEWS.find((v) => v.id === view)!;
  const sun = view === 'sun';
  const activeKit = MOBILE_KITS.find((k) => k.name === kit)!;
  const related = relatedTo(product);

  // Capture the selection into the cart; the Link then opens the cart.
  const addToCartNow = () => {
    const selected = addOns.filter((a) => extras.includes(a.id));
    const addon = selected.reduce((s, a) => s + a.amount, 0);
    const extrasText = selected.length ? selected.map((a) => a.label).join(', ') : 'No add-ons';
    const unit = Number(activeKit.price.replace(/[^0-9.]/g, '')) || 0;
    const inStock = product.availability === 'In stock';
    addToCart({
      id: makeLineId({ slug: product.slug, style: activeKit.name, size, extras: extrasText }),
      slug: product.slug,
      name: product.name,
      style: activeKit.name,
      shortStyle: activeKit.name,
      size,
      unit,
      addon,
      addonLabel: selected.map((a) => a.label).join(' + '),
      extras: extrasText,
      bg: product.bg,
      c1: product.c1,
      badge: inStock ? 'IN STOCK' : 'PRE-ORDER',
      badgeBg: inStock ? '#E4FBF0' : '#FFF1D6',
      badgeColor: inStock ? '#1F7A5A' : '#8A5A00',
    });
  };

  const chromeBg = sun ? '#241F4A' : '#FFFFFF';
  const chromeFg = sun ? '#FFFFFF' : '#1A1730';

  return (
    <Wrap>
      <Stage $bg={sun ? '#140F36' : '#F6F5FB'}>
        <MobileSubHeader
          backHref={routes.shop}
          backLabel="Back to shop"
          tone={sun ? 'dark' : 'light'}
          active={routes.shop}
        />
        <StageArt>
          <StageBadge $bg={chromeBg} $fg={chromeFg}>
            {current.badge}
          </StageBadge>
          {view === 'detail' ? (
            <ArtPhoto slug={product.slug} name={product.name} width={300} />
          ) : (
            <TeePhoto slug={product.slug} name={product.name} v={PHOTO[view]} width={282} priority />
          )}
        </StageArt>
        <ViewRow role="tablist" aria-label="Product views">
          {VIEWS.map((v) => (
            <ViewChip
              key={v.id}
              type="button"
              role="tab"
              aria-selected={v.id === view}
              $active={v.id === view}
              $sun={sun}
              onClick={() => setView(v.id)}
            >
              {v.label}
            </ViewChip>
          ))}
        </ViewRow>
      </Stage>

      <SheetBody>
        <section>
          <ConceptSheet slug={product.slug} name={product.name} />
        </section>
        <section>
          <TitleRow>
            <div style={{ flex: '1 1 0', minWidth: 0 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#7A739E', letterSpacing: '0.3px' }}>
                {product.theme}
              </span>
              <h1>{product.name}</h1>
            </div>
            <div style={{ flex: '0 0 auto', textAlign: 'right' }}>
              <strong style={{ display: 'block', fontFamily: "'Space Grotesk', sans-serif", fontSize: 26 }}>
                {activeKit.price}
              </strong>
              <span style={{ display: 'block', fontSize: 11, color: '#7A739E', marginTop: 2 }}>Pre-order</span>
            </div>
          </TitleRow>
          <p style={{ margin: '12px 0 0', fontSize: 15, lineHeight: 1.6, color: '#5C5775' }}>{current.note}</p>
        </section>

        <Facts>
          <Fact $tint="#FFF4D6">
            <strong>Solar background</strong>
            <span>Reacts outdoors, fades inside</span>
          </Fact>
          <Fact $tint="#FFE9F4">
            <strong>12 markers</strong>
            <span>Permanent, fabric safe</span>
          </Fact>
          <Fact $tint="#E7F0FF">
            <strong>Youth S–Adult XL</strong>
            <span>Seven sizes</span>
          </Fact>
        </Facts>

        <section>
          <h2 style={{ fontSize: 16, marginBottom: 10 }}>Choose your kit</h2>
          <Rail>
            {MOBILE_KITS.map((k) => (
              <KitCard
                key={k.name}
                type="button"
                aria-pressed={k.name === kit}
                $active={k.name === kit}
                onClick={() => setKit(k.name)}
              >
                <KitTop>
                  <span>{k.num}</span>
                  <Dot $on={k.name === kit} />
                </KitTop>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>
                  {k.name}
                </span>
                <span style={{ fontSize: 12, lineHeight: 1.45, color: '#5C5775' }}>{k.body}</span>
                <strong style={{ fontSize: 15 }}>{k.price}</strong>
              </KitCard>
            ))}
          </Rail>
        </section>

        <section>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <h2 style={{ fontSize: 16 }}>Size</h2>
            <Link href={routes.support} style={{ fontSize: 13, fontWeight: 600 }}>
              Size guide
            </Link>
          </div>
          <SizeGrid>
            {sizes.map((s) => (
              <SizeButton
                key={s}
                type="button"
                aria-pressed={s === size}
                aria-label={s}
                $active={s === size}
                onClick={() => setSize(s)}
              >
                {s.replace('Youth ', 'Y ').replace('Adult ', 'A ')}
              </SizeButton>
            ))}
          </SizeGrid>
        </section>

        <section>
          <h2 style={{ fontSize: 16, marginBottom: 10 }}>Add-ons</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {addOns.map((a) => (
              <AddonRow key={a.id}>
                <input
                  type="checkbox"
                  checked={extras.includes(a.id)}
                  onChange={() =>
                    setExtras((xs) => (xs.includes(a.id) ? xs.filter((x) => x !== a.id) : [...xs, a.id]))
                  }
                />
                <span>{a.label}</span>
                <strong style={{ fontSize: 14 }}>{a.price}</strong>
              </AddonRow>
            ))}
          </div>
        </section>

        <BoxCard>
          <h2>What&apos;s in the box</h2>
          <BoxGrid>
            {INCLUDED.map((i) => (
              <BoxItem key={i.title} $tint={i.tint}>
                <span aria-hidden="true" />
                <span>{i.title}</span>
              </BoxItem>
            ))}
          </BoxGrid>
          <p>
            The whole design sits in a single front panel on the chest — not across the whole shirt.
            The solar ink is printed around the illustration, never inside it, so your marker colors
            look the same indoors and out.
          </p>
        </BoxCard>

        <section>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <h2 style={{ fontSize: 20, letterSpacing: '-0.3px' }}>Goes well with</h2>
            <Link href={routes.shop} style={{ fontSize: 13, fontWeight: 600 }}>
              All 20 →
            </Link>
          </div>
          <Rail>
            {related.map((r) => (
              <RelCard key={r.slug} href={routes.product(r.slug)} $bg={r.bg}>
                <div style={{ padding: 12, display: 'flex', justifyContent: 'center' }}>
                  <TeeSwap slug={r.slug} name={r.name} width={132} tag={false} />
                </div>
                <RelMeta>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13 }}>
                    {r.name}
                  </span>
                  <strong style={{ fontSize: 13 }}>{r.price}</strong>
                </RelMeta>
              </RelCard>
            ))}
          </Rail>
        </section>

        <MobileFooter />
      </SheetBody>

      <BuyBar>
        <BarMeta>
          <span>
            {activeKit.name} · {size}
          </span>
          <strong>{activeKit.price}</strong>
        </BarMeta>
        <BarCta href={routes.cart} onClick={addToCartNow}>
          Pre-order
        </BarCta>
      </BuyBar>
    </Wrap>
  );
}
