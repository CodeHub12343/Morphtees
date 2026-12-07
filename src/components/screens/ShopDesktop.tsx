'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { TeeSwap } from '@/components/art/TeePhoto';
import { CreatorDesignCard } from '@/components/art/CreatorDesignCard';
import type { DesignView } from '@/lib/creators';
import {
  Body,
  Card,
  Eyebrow,
  Grid,
  H2,
  H3,
  InkButton,
  Input,
  Label,
  OutlineButton,
  Section,
  Select,
  TextLink,
} from '@/components/ui/primitives';
import { products, sortOptions, themes } from '@/data/products';
import { styles } from '@/data/styles';
import { routes } from '@/data/site';

const Hero = styled.section`
  padding: 48px var(--gutter) 28px;
  background: ${({ theme }) => theme.colors.surface};

  h1 {
    font-size: 42px;
    letter-spacing: -1px;
  }

  ${mq.tablet} {
    padding: 36px 28px 24px;
    h1 {
      font-size: 32px;
    }
  }
`;

const HeroLede = styled.p`
  margin: 12px 0 0;
  font-size: 17px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.muted};
  max-width: 680px;
`;

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  padding: 32px var(--gutter) 64px;
  align-items: flex-start;

  ${mq.tablet} {
    padding: 24px 28px 48px;
    gap: 20px;
  }
`;

const Sidebar = styled.aside`
  flex: 1 1 240px;
  min-width: 0;
  max-width: 280px;
  display: flex;
  flex-direction: column;
  gap: 26px;

  /* Tablet turns the filter rail into a horizontal chip row (canvas note n12). */
  ${mq.tablet} {
    max-width: none;
    flex: 1 1 100%;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 16px;
    align-items: flex-end;
  }
`;

const FilterGroup = styled.div`
  ${mq.tablet} {
    flex: 1 1 260px;
    min-width: 0;
  }
`;

const GroupTitle = styled.h2`
  font-size: 15px;
  margin-bottom: 12px;
`;

const StyleList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 9px;

  ${mq.tablet} {
    flex-direction: row;
    flex-wrap: wrap;
  }
`;

const StyleRow = styled.div`
  display: flex;
  gap: 8px;
  align-items: stretch;
`;

const FilterButton = styled.button<{ $active: boolean }>`
  flex: 1 1 0;
  min-width: 0;
  text-align: left;
  min-height: 44px;
  padding: 11px 14px;
  border-radius: 12px;
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 500;
`;

const InfoLink = styled(Link)`
  flex: 0 0 auto;
  width: 44px;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  color: ${({ theme }) => theme.colors.violetDeep};
  text-decoration: none;
  font-size: 15px;
  font-weight: 700;
`;

const ThemeChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const ThemeChip = styled.button<{ $active: boolean }>`
  padding: 8px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : '#4A4466')};
  font-size: 13px;
  min-height: 36px;
`;

const CheckRow = styled.label`
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  min-height: 32px;

  input {
    width: 18px;
    height: 18px;
  }
`;

const Main = styled.main`
  flex: 999 1 720px;
  min-width: 0;
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 20px;
`;

const SortLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;

  select {
    width: auto;
    min-height: 44px;
    padding: 10px 12px;
    border-radius: 10px;
    font-size: 14px;
  }
`;

const ProductCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.white};
  display: flex;
  flex-direction: column;
`;

const Thumb = styled.div<{ $bg: string }>`
  background: ${({ theme }) => theme.colors.white};
  padding: 10px 16px 4px;
  position: relative;
  display: flex;
  justify-content: center;
`;

const Badge = styled.span`
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 1;
  white-space: nowrap;
  box-shadow: 0 2px 8px rgba(26, 23, 48, 0.08);
  padding: 5px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  font-size: 11px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.ink};
`;

const CardBody = styled.div`
  padding: 16px 16px 18px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-grow: 1;
`;

const CardFoot = styled.div`
  margin-top: auto;
  padding-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const EmptyState = styled.div`
  border: 1px dashed ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 36px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  flex-direction: column;
  gap: 12px;
  align-items: flex-start;
`;

const CtaPanel = styled.div`
  margin-top: 36px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 28px;
  background: #fff9e8;
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  align-items: center;
  justify-content: space-between;
`;

const ALL = 'All styles';

export function ShopDesktop({ creatorDesigns = [] }: { creatorDesigns?: DesignView[] }) {
  const [style, setStyle] = useState(ALL);
  const [theme, setTheme] = useState<string | null>(null);
  const [query, setQuery] = useState('');

  const activeStyle = styles.find((s) => s.title === style) ?? null;

  const list = useMemo(() => {
    let out = products;
    if (activeStyle) {
      const slugs = activeStyle.designs.map((d) => d.slug);
      out = activeStyle.blank ? [] : out.filter((p) => slugs.includes(p.slug));
    }
    if (theme) out = out.filter((p) => p.themeKey === theme);
    const q = query.trim().toLowerCase();
    if (q) out = out.filter((p) => (p.name + p.theme + p.blurb).toLowerCase().includes(q));
    return out;
  }, [activeStyle, theme, query]);

  // Creator designs join the main grid under the same theme/search filters. The
  // t-shirt-style filter maps to curated catalogue slugs only, so a specific
  // style selection hides them (they are not part of those collections).
  const creatorList = useMemo(() => {
    if (activeStyle) return [];
    let out = creatorDesigns;
    if (theme) out = out.filter((d) => d.themeKey === theme);
    const q = query.trim().toLowerCase();
    if (q) out = out.filter((d) => (d.title + d.theme + d.blurb).toLowerCase().includes(q));
    return out;
  }, [creatorDesigns, activeStyle, theme, query]);

  const total = list.length + creatorList.length;

  return (
    <>
      <SiteHeader active={routes.shop} showCta={false} />

      <Hero>
        <h1>The MorphTees collection</h1>
        <HeroLede>
          Twenty original line-art designs across space, wildlife, dinosaurs, fantasy, ocean and
          more. Choose a design first, then pick the style and kit that suits you.
        </HeroLede>
      </Hero>

      <Layout>
        <Sidebar>
          <FilterGroup>
            <Label htmlFor="search" style={{ display: 'block', marginBottom: 8 }}>
              Search designs
            </Label>
            <Input
              id="search"
              type="search"
              placeholder="Dragon, wolf, pirate…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </FilterGroup>

          <FilterGroup>
            <GroupTitle>T-shirt style</GroupTitle>
            <StyleList>
              {[ALL, ...styles.map((s) => s.title)].map((label) => {
                const match = styles.find((s) => s.title === label);
                return (
                  <StyleRow key={label}>
                    <FilterButton
                      type="button"
                      $active={label === style}
                      aria-pressed={label === style}
                      onClick={() => setStyle(label)}
                    >
                      {label}
                    </FilterButton>
                    {match && (
                      <InfoLink href={routes.style(match.slug)} aria-label={`About ${match.title}`}>
                        i
                      </InfoLink>
                    )}
                  </StyleRow>
                );
              })}
            </StyleList>
          </FilterGroup>

          <FilterGroup>
            <GroupTitle>Theme</GroupTitle>
            <ThemeChips>
              {themes.map((t) => (
                <ThemeChip
                  key={t}
                  type="button"
                  $active={t === theme}
                  aria-pressed={t === theme}
                  onClick={() => setTheme(t === theme ? null : t)}
                >
                  {t}
                </ThemeChip>
              ))}
            </ThemeChips>
          </FilterGroup>

          <FilterGroup>
            <GroupTitle>Availability</GroupTitle>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              <CheckRow>
                <input type="checkbox" defaultChecked /> Pre-order
              </CheckRow>
              <CheckRow>
                <input type="checkbox" /> In stock
              </CheckRow>
            </div>
          </FilterGroup>
        </Sidebar>

        <Main>
          <Toolbar>
            <Body $size="14px">
              Showing <strong>{total}</strong> {total === 1 ? 'design' : 'designs'} · filter: <strong>{style}</strong>
              {theme ? ` · ${theme}` : ''}
              {creatorList.length > 0 ? ` · incl. ${creatorList.length} by creators` : ''}
            </Body>
            <SortLabel>
              Sort by
              <Select aria-label="Sort designs">
                {sortOptions.map((o) => (
                  <option key={o}>{o}</option>
                ))}
              </Select>
            </SortLabel>
          </Toolbar>

          <Body $size="13px" style={{ margin: '-6px 0 18px', color: '#7A739E' }}>
            Every design is shown in sunlight. Hover or tap-and-hold a card to see the uncolored line art your kit actually ships with.
          </Body>

          {total > 0 ? (
            <Grid $cols={4} $tablet={3} $mobile={2} $gap="20px">
              {list.map((p) => (
                <ProductCard key={p.slug}>
                  <Thumb $bg={p.bg}>
                    <Badge>{p.badge}</Badge>
                    <TeeSwap slug={p.slug} name={p.name} width={190} />
                  </Thumb>
                  <CardBody>
                    <Eyebrow>{p.theme}</Eyebrow>
                    <H3 $size="16px">{p.name}</H3>
                    <Body $size="13px">{p.blurb}</Body>
                    <CardFoot>
                      <TextLink as={Link} href={routes.product(p.slug)} $size="13px">
                        View product
                      </TextLink>
                    </CardFoot>
                  </CardBody>
                </ProductCard>
              ))}
              {creatorList.map((d) => (
                <CreatorDesignCard key={d.reference} design={d} showCreator thumbWidth={150} />
              ))}
            </Grid>
          ) : (
            <EmptyState>
              <H3>
                {activeStyle?.blank
                  ? `${activeStyle.title} ships blank`
                  : 'No designs match these filters'}
              </H3>
              <Body $size="15px">
                {activeStyle?.blank
                  ? 'There is no printed design to choose for this style — the tee arrives blank and you draw on it yourself.'
                  : 'Clear a filter, or create the design you had in mind in the AI Creation Portal.'}
              </Body>
              {activeStyle?.blank ? (
                <InkButton as={Link} href={routes.style(activeStyle.slug)}>
                  See this style
                </InkButton>
              ) : (
                <OutlineButton
                  type="button"
                  onClick={() => {
                    setStyle(ALL);
                    setTheme(null);
                    setQuery('');
                  }}
                >
                  Clear filters
                </OutlineButton>
              )}
            </EmptyState>
          )}

          <CtaPanel>
            <div style={{ flex: '1 1 420px', minWidth: 0 }}>
              <H2 style={{ fontSize: 22 }}>Don&apos;t see the design you want?</H2>
              <Body $size="15px" style={{ marginTop: 8 }}>
                Generate your own line art in the AI Creation Portal, or send your idea to our design
                team and we will draw it for you.
              </Body>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <InkButton as={Link} href={routes.portal}>
                Open AI Portal
              </InkButton>
              <OutlineButton as={Link} href={routes.support} style={{ borderColor: '#1A1730' }}>
                Ask a designer
              </OutlineButton>
            </div>
          </CtaPanel>
        </Main>
      </Layout>

      <SiteFooter />
    </>
  );
}
