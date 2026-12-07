'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { MobileFooter, MobileSubHeader } from '@/components/layout/MobileChrome';
import { TeeArt } from '@/components/art/TeeArt';
import { TeeFlipButton, TeeSwap } from '@/components/art/TeePhoto';
import { CreatorDesignCard } from '@/components/art/CreatorDesignCard';
import { Rail, Sheet, StickyBar, VisuallyHidden } from '@/components/ui/primitives';
import { products, themes } from '@/data/products';
import { routes } from '@/data/site';
import type { DesignView } from '@/lib/creators';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.white};
`;

const Dark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
`;

const HeroBody = styled.section`
  padding: 0 18px 26px;

  h1 {
    font-size: 32px;
    line-height: 1.05;
    letter-spacing: -1px;
    margin-bottom: 12px;
  }
`;

const SearchRow = styled.div`
  display: flex;
  gap: 10px;
  align-items: center;
`;

const SearchField = styled.input`
  flex: 1 1 0;
  min-width: 0;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  min-height: 48px;
`;

const FilterToggle = styled.button`
  flex: 0 0 auto;
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SheetBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding-top: 20px;
  padding-bottom: 0;
`;

const Chip = styled.button<{ $active: boolean }>`
  min-height: 44px;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
`;

const Count = styled.p`
  margin: 6px 0 0;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.muted};
`;

const WeekCard = styled(Link)`
  display: block;
  border-radius: 26px;
  background: #f1edff;
  text-decoration: none;
  color: ${({ theme }) => theme.colors.ink};
  overflow: hidden;
  position: relative;

  &:hover {
    text-decoration: none;
  }
`;

const WeekBadge = styled.span`
  position: absolute;
  top: 16px;
  left: 16px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
  z-index: 1;
`;

const WeekMeta = styled.span`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  background: ${({ theme }) => theme.colors.white};
  margin: 0 12px 12px;
  border-radius: 18px;
  padding: 14px 16px;
`;

const ThemeTile = styled.button<{ $bg: string; $active: boolean }>`
  width: 120px;
  border-radius: 18px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.ink : 'transparent')};
  background: ${({ $bg }) => $bg};
  padding: 14px;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 44px;
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
`;

/**
 * The card is a plain box, not a link: the flip button has to sit outside the
 * anchor, so the design name below carries a stretched link over the whole card
 * instead.
 */
const MiniCard = styled.div<{ $bg: string }>`
  position: relative;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ $bg }) => $bg};
  color: ${({ theme }) => theme.colors.ink};
  display: flex;
  flex-direction: column;
  overflow: hidden;
`;

const MiniLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }

  &:hover {
    text-decoration: none;
  }

  &:focus-visible::after {
    outline: 2px solid #5b21b6;
    outline-offset: -3px;
  }
`;

const MiniThumb = styled.span`
  display: flex;
  justify-content: center;
  padding: 12px 12px 0;
  position: relative;
`;

const MiniBadge = styled.span`
  position: absolute;
  top: 10px;
  left: 10px;
  padding: 4px 9px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

const MiniMeta = styled.span`
  background: ${({ theme }) => theme.colors.white};
  margin: 10px 8px 8px;
  border-radius: 14px;
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const LoadMore = styled.button`
  width: 100%;
  min-height: 50px;
  margin-top: 14px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  font-weight: 600;
`;

const MakeCard = styled.section`
  border-radius: 26px;
  background: #fff9e8;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  h2 {
    font-size: 21px;
    letter-spacing: -0.4px;
    line-height: 1.15;
  }
  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const SplitCta = styled.div`
  display: flex;
  gap: 10px;

  a {
    flex: 1 1 0;
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 14px;
    font-weight: 700;
    font-size: 14px;
    text-decoration: none;
  }
`;

const BarLink = styled(Link)<{ $primary?: boolean }>`
  flex: 1 1 0;
  min-height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;
  background: ${({ $primary, theme }) => ($primary ? theme.colors.magenta : theme.colors.white)};
  color: ${({ $primary, theme }) => ($primary ? theme.colors.white : theme.colors.ink)};
  border: 1px solid ${({ $primary, theme }) => ($primary ? theme.colors.magenta : theme.colors.border)};

  &:hover {
    text-decoration: none;
  }
`;

const FILTERS = [
  { label: 'All styles', slugs: null as string[] | null },
  { label: 'Solar kits', badge: 'Solar Kit' },
  { label: 'Classic', badge: 'Classic' },
  { label: 'Premium', badge: 'Premium' },
];

const THEME_ICONS: Record<string, string> = {
  Space: 'M20 6v28M6 20h28',
  Wildlife: 'M12 26a8 8 0 0 1 16 0zM14 12l-3-4M26 12l3-4',
  Dinosaurs: 'M8 28c6-14 18-18 24-16-4 4-6 10-12 12l-6 4z',
  Ocean: 'M6 24q7-8 14 0t14 0M6 14q7-8 14 0t14 0',
  Fantasy: 'M20 6l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z',
  Robots: 'M10 14h20v16H10zM16 20h.01M24 20h.01M20 8v6',
};

const THEME_TINTS: Record<string, string> = {
  Space: '#F1EDFF',
  Wildlife: '#FFF1E6',
  Dinosaurs: '#E9FBF1',
  Ocean: '#E6FBFA',
  Fantasy: '#FFEAF4',
  Robots: '#EFF1F6',
};

export function ShopMobile({ creatorDesigns = [] }: { creatorDesigns?: DesignView[] }) {
  const [filter, setFilter] = useState('All styles');
  const [theme, setTheme] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(10);
  /** Which card is flipped to its line art; touch has no hover. */
  const [flip, setFlip] = useState<string | null>(null);

  const week = products[0];

  const list = useMemo(() => {
    const def = FILTERS.find((f) => f.label === filter);
    let out = products;
    if (def && 'badge' in def && def.badge) out = out.filter((p) => p.badge === def.badge);
    if (theme) out = out.filter((p) => p.themeKey === theme);
    const q = query.trim().toLowerCase();
    if (q) out = out.filter((p) => (p.name + p.theme + p.blurb).toLowerCase().includes(q));
    return out;
  }, [filter, theme, query]);

  // Creator designs honour the same badge/theme/search filters and sit in their
  // own section below the catalogue grid.
  const creatorList = useMemo(() => {
    const def = FILTERS.find((f) => f.label === filter);
    let out = creatorDesigns;
    if (def && 'badge' in def && def.badge) out = out.filter((d) => d.badge === def.badge);
    if (theme) out = out.filter((d) => d.themeKey === theme);
    const q = query.trim().toLowerCase();
    if (q) out = out.filter((d) => (d.title + d.theme + d.blurb).toLowerCase().includes(q));
    return out;
  }, [creatorDesigns, filter, theme, query]);

  const shown = list.slice(0, limit);
  const themeTiles = Object.keys(THEME_ICONS);

  return (
    <Wrap>
      <Dark>
        <MobileSubHeader title="Shop" backHref={routes.home} backLabel="Back home" active={routes.shop} />
        <HeroBody>
          <h1>
            20 designs,
            <br />
            five ways to make them
          </h1>
          <SearchRow>
            <VisuallyHidden as="label" htmlFor="msearch">
              Search designs
            </VisuallyHidden>
            <SearchField
              id="msearch"
              type="search"
              placeholder="Dragon, wolf, pirate…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <FilterToggle type="button" aria-label="Clear filters" onClick={() => { setFilter('All styles'); setTheme(null); }}>
              <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true">
                <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                  <path d="M4 7h16M7 12h10M10 17h4" />
                </g>
              </svg>
            </FilterToggle>
          </SearchRow>
        </HeroBody>
      </Dark>

      <SheetBody>
        <section>
          <Rail>
            {FILTERS.map((f) => (
              <Chip
                key={f.label}
                type="button"
                $active={f.label === filter}
                aria-pressed={f.label === filter}
                onClick={() => {
                  setFilter(f.label);
                  setLimit(10);
                }}
              >
                {f.label}
              </Chip>
            ))}
          </Rail>
          <Count>
            <strong>{list.length}</strong> {list.length === 1 ? 'design' : 'designs'} · {filter}
            {theme ? ` · ${theme}` : ''}
          </Count>
        </section>

        <section>
          <WeekCard href={routes.product(week.slug)}>
            <WeekBadge>DESIGN OF THE WEEK</WeekBadge>
            <span style={{ display: 'flex', justifyContent: 'center', padding: '14px 0 0' }}>
              <TeeArt
                width={220}
                label={`${week.name} tee design`}
                auraColors={[week.c1, week.c2, week.c1]}
                auraOpacity={0.9}
                printPanel
              />
            </span>
            <WeekMeta>
              <span>
                <span style={{ display: 'block', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 17 }}>
                  {week.name}
                </span>
                <span style={{ display: 'block', fontSize: 12, color: '#7A739E', marginTop: 3 }}>
                  Space &amp; astronauts · Solar kit
                </span>
              </span>
            </WeekMeta>
          </WeekCard>
        </section>

        <section>
          <h2 style={{ fontSize: 18, marginBottom: 10 }}>Browse by theme</h2>
          <Rail>
            {themeTiles.map((t) => {
              const n = products.filter((p) => p.themeKey === t).length;
              return (
                <ThemeTile
                  key={t}
                  type="button"
                  $bg={THEME_TINTS[t]}
                  $active={theme === t}
                  aria-pressed={theme === t}
                  onClick={() => {
                    setTheme(theme === t ? null : t);
                    setLimit(10);
                  }}
                >
                  <svg viewBox="0 0 40 40" width={30} height={30} aria-hidden="true">
                    <g fill="none" stroke="#1A1730" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
                      <path d={THEME_ICONS[t]} />
                    </g>
                  </svg>
                  <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13 }}>{t}</span>
                  <span style={{ fontSize: 11, color: '#5C5775' }}>{n} {n === 1 ? 'design' : 'designs'}</span>
                </ThemeTile>
              );
            })}
          </Rail>
        </section>

        <section>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
            <h2 style={{ fontSize: 20, letterSpacing: '-0.4px' }}>All designs</h2>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#5B21B6' }}>Sort: Featured</span>
          </div>
          <p style={{ margin: '-4px 0 12px', fontSize: 12, lineHeight: 1.5, color: '#7A739E' }}>
            Shown in sunlight. Tap ↺ on a design to see the uncolored line art your kit ships with.
          </p>
          {shown.length > 0 ? (
            <>
              <Grid2>
                {shown.map((p, i) => (
                  <MiniCard key={p.slug} $bg={p.bg}>
                    <MiniThumb>
                      <MiniBadge>{p.badge.toUpperCase()}</MiniBadge>
                      <TeeSwap
                        slug={p.slug}
                        name={p.name}
                        width={i % 3 === 0 ? 170 : 142}
                        tag={false}
                        flipped={flip === p.slug}
                      />
                      <TeeFlipButton
                        on={flip === p.slug}
                        name={p.name}
                        onToggle={() => setFlip((f) => (f === p.slug ? null : p.slug))}
                        style={{ left: '50%', bottom: -12, transform: 'translateX(-50%)' }}
                      />
                    </MiniThumb>
                    <MiniMeta>
                      <MiniLink
                        href={routes.product(p.slug)}
                        style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13, lineHeight: 1.25 }}
                      >
                        {p.name}
                      </MiniLink>
                      <span style={{ fontSize: 10, color: '#7A739E' }}>{p.themeKey}</span>
                    </MiniMeta>
                  </MiniCard>
                ))}
              </Grid2>
              {shown.length < list.length && (
                <LoadMore type="button" onClick={() => setLimit((n) => n + 10)}>
                  Load {Math.min(10, list.length - shown.length)} more designs
                </LoadMore>
              )}
            </>
          ) : (
            <p style={{ fontSize: 14, color: '#5C5775' }}>
              No designs match these filters. Clear them, or make your own below.
            </p>
          )}
        </section>

        {creatorList.length > 0 && (
          <section>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 6 }}>
              <h2 style={{ fontSize: 20, letterSpacing: '-0.4px' }}>By MorphTees creators</h2>
              <Link href={routes.marketplace} style={{ fontSize: 13, fontWeight: 600, color: '#5B21B6', textDecoration: 'none' }}>
                See all →
              </Link>
            </div>
            <p style={{ margin: '0 0 12px', fontSize: 12, lineHeight: 1.5, color: '#7A739E' }}>
              Original solar-active designs from independent creators. Every purchase supports the artist.
            </p>
            <Grid2>
              {creatorList.slice(0, 6).map((d) => (
                <CreatorDesignCard key={d.reference} design={d} showCreator thumbWidth={132} />
              ))}
            </Grid2>
          </section>
        )}

        <MakeCard>
          <h2>Not the one? Make your own.</h2>
          <p>Generate line art from a sentence, or send your idea to our designers.</p>
          <SplitCta>
            <Link href={routes.portal} style={{ background: '#1A1730', color: '#FFFFFF' }}>
              AI Portal
            </Link>
            <Link href={routes.support} style={{ border: '1px solid #1A1730', color: '#1A1730' }}>
              Ask a designer
            </Link>
          </SplitCta>
        </MakeCard>

        <MobileFooter />
      </SheetBody>

      <StickyBar>
        <BarLink href={routes.compare}>Compare styles</BarLink>
        <BarLink href={routes.product(week.slug)} $primary>
          View a design
        </BarLink>
      </StickyBar>
    </Wrap>
  );
}
