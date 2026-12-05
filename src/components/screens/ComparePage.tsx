'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { MobileSubHeader } from '@/components/layout/MobileChrome';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { TeePhoto } from '@/components/art/TeePhoto';
import {
  Band,
  Body,
  Card,
  Grid,
  H2,
  H3,
  InkButton,
  Note,
  OutlineButton,
  PrimaryButton,
  Section,
  TextLink,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { styles } from '@/data/styles';
import { heroDesign } from '@/data/products';
import {
  compareColumns,
  compareResult,
  compareRowLabels,
  matches,
  printedOptions,
  solarOptions,
  type PrintedAnswer,
  type SolarAnswer,
} from '@/data/compare';

const StyleNav = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding: 18px var(--gutter);
  border-bottom: 1px solid ${({ theme }) => theme.colors.surfaceAlt};

  ${mq.tablet} {
    padding: 14px 28px;
  }
  ${mq.mobile} {
    padding: 14px 18px;
    flex-wrap: nowrap;
    overflow-x: auto;
  }
`;

const NavChip = styled(Link)<{ $active?: boolean }>`
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    text-decoration: none;
  }
`;

const Head = styled.section`
  padding: 48px var(--gutter) 28px;

  h1 {
    font-size: 44px;
    letter-spacing: -1.2px;
  }

  ${mq.tablet} {
    padding: 36px 28px 24px;
    h1 {
      font-size: 32px;
    }
  }
  ${mq.mobile} {
    padding: 26px 18px 18px;
    h1 {
      font-size: 28px;
      letter-spacing: -0.8px;
    }
  }
`;

const Chooser = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  padding: 26px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  align-items: flex-start;

  ${mq.mobile} {
    padding: 18px;
    gap: 18px;
  }
`;

const AnswerChip = styled.button<{ $active: boolean }>`
  min-height: 44px;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.ink)};
  font-size: 14px;
  font-weight: 600;
`;

const ResultCard = styled.div`
  flex: 1 1 320px;
  min-width: 0;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  padding: 22px;
`;

const TableWrap = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  overflow-x: auto;
`;

const Table = styled.table`
  min-width: 920px;

  caption {
    text-align: left;
    padding: 22px 18px 6px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 22px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.ink};
  }

  th,
  td {
    text-align: left;
    vertical-align: top;
    padding: 16px 18px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.surfaceAlt};
    font-size: 14px;
    line-height: 1.55;
  }
`;

const RowHead = styled.th`
  background: #faf9fd;
  font-size: 14px;
  font-weight: 600;
`;

const ColHead = styled.th<{ $bg: string; $accent: string }>`
  background: ${({ $bg }) => $bg};
  border-bottom: 2px solid ${({ $accent }) => $accent} !important;
`;

const PreBand = styled(Band)`
  background: ${({ theme }) => theme.colors.navy};
  padding: 44px 48px;
  margin-bottom: 56px;
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  align-items: center;
  justify-content: space-between;
`;

/* --------------------------------------------------- mobile comparison cards */
/*
 * The wide table is unreadable on a phone — you can only ever see one column.
 * On mobile each style becomes its own card you read top to bottom, and the
 * chooser above still dims the styles that do not match your answers.
 */
const CompareCards = styled.div`
  display: grid;
  gap: 12px;
`;

const CompareCard = styled.div<{ $dim?: boolean }>`
  border-radius: 18px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  opacity: ${({ $dim }) => ($dim ? 0.48 : 1)};
  transition: opacity 0.2s ease;
`;

const CompareCardHead = styled.div<{ $tint: string; $accent: string }>`
  background: ${({ $tint }) => $tint};
  border-bottom: 2px solid ${({ $accent }) => $accent};
  padding: 14px 16px;

  .num {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.4px;
    color: #7a739e;
  }
  a.name {
    display: block;
    margin-top: 3px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-weight: 700;
    font-size: 18px;
    color: ${({ theme }) => theme.colors.ink};
    text-decoration: none;
  }
  .price {
    display: block;
    margin-top: 6px;
    font-weight: 700;
    font-size: 15px;
    color: ${({ theme }) => theme.colors.ink};
  }
  .flag {
    display: inline-block;
    margin-top: 8px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.3px;
  }
`;

const CompareRows = styled.dl`
  margin: 0;
  padding: 2px 16px 12px;

  > div {
    display: grid;
    gap: 2px;
    padding: 10px 0;
    border-bottom: 1px solid ${({ theme }) => theme.colors.surfaceAlt};
  }
  > div:last-child {
    border-bottom: none;
  }
  dt {
    font-size: 11.5px;
    font-weight: 700;
    letter-spacing: 0.3px;
    color: #7a739e;
    text-transform: uppercase;
  }
  dd {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: #4a4466;
  }
`;

/* ------------------------------------------------ three real views of a tee */
/* Replaces the baked "VIEW 1/2/3" composite with the real design in its three
 * real states: a 3-up board on desktop, an asymmetric colour bento on mobile
 * with the solar view (what the product does) as the hero. */
const threeViews = [
  {
    n: '01',
    v: 'lineart' as const,
    tint: '#EEF3FF',
    accent: '#3B6FE0',
    tag: 'Arrives',
    head: 'Line art only',
    copy: 'Uncolored line art, as it ships.',
  },
  {
    n: '02',
    v: 'sun' as const,
    tint: 'linear-gradient(165deg, #FFF4D6 0%, #FFE39B 100%)',
    accent: '#E8930C',
    tag: 'In the sun',
    head: 'Solar background',
    copy: 'Daylight lights the printed background around the art.',
  },
  {
    n: '03',
    v: 'full' as const,
    tint: '#FFE9F4',
    accent: '#FF2D95',
    tag: 'Colored',
    head: 'Fully colored',
    copy: 'Once you color inside the lines.',
  },
];

const ViewsGrid = styled.ol`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  max-width: 880px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const ViewsCard = styled.li<{ $tint: string }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 2px;
  padding: 22px 18px 20px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
`;

const VBento = styled.ol`
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;

  > li:nth-child(1) {
    grid-column: 2;
    grid-row: 1;
  }
  > li:nth-child(2) {
    grid-column: 1;
    grid-row: 1 / span 2;
  }
  > li:nth-child(3) {
    grid-column: 2;
    grid-row: 2;
  }
`;

const VTile = styled.li<{ $tint: string; $feature?: boolean }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: ${({ $feature }) => ($feature ? 'column' : 'row')};
  align-items: center;
  gap: ${({ $feature }) => ($feature ? '10px' : '11px')};
  padding: ${({ $feature }) => ($feature ? '14px 14px 16px' : '10px 12px')};
  border-radius: 18px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
`;

const VText = styled.div`
  position: relative;
  min-width: 0;
`;

const VPic = styled.div<{ $w: number }>`
  position: relative;
  flex: 0 0 auto;
  width: 100%;
  max-width: ${({ $w }) => $w}px;
`;

const VGhost = styled.span<{ $accent: string; $big?: boolean }>`
  position: absolute;
  top: ${({ $big }) => ($big ? '4px' : '0')};
  right: 12px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: ${({ $big }) => ($big ? '60px' : '44px')};
  line-height: 1;
  color: ${({ $accent }) => $accent};
  opacity: 0.15;
  pointer-events: none;
`;

const VTag = styled.span<{ $accent: string }>`
  position: relative;
  display: inline-block;
  padding: 3px 10px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const VHead = styled.strong`
  position: relative;
  display: block;
  margin-top: 7px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 15px;
  color: ${({ theme }) => theme.colors.ink};
`;

const VCopy = styled.span`
  position: relative;
  display: block;
  margin-top: 4px;
  font-size: 12.5px;
  line-height: 1.45;
  color: #5c5775;
`;

function ThreeRealViews() {
  const { slug, name } = heroDesign;
  return (
    <>
      <DesktopView>
        <ViewsGrid>
          {threeViews.map((d) => (
            <ViewsCard key={d.n} $tint={d.tint}>
              <VGhost $accent={d.accent} aria-hidden="true">
                {d.n}
              </VGhost>
              <VPic $w={240}>
                <TeePhoto slug={slug} name={name} v={d.v} width={240} />
              </VPic>
              <VTag $accent={d.accent}>{d.tag}</VTag>
              <VHead>{d.head}</VHead>
              <VCopy>{d.copy}</VCopy>
            </ViewsCard>
          ))}
        </ViewsGrid>
      </DesktopView>

      <MobileView>
        <VBento>
          <VTile $tint={threeViews[0].tint}>
            <VGhost $accent={threeViews[0].accent} aria-hidden="true">
              01
            </VGhost>
            <VPic $w={58}>
              <TeePhoto slug={slug} name={name} v="lineart" width={58} />
            </VPic>
            <VText>
              <VTag $accent={threeViews[0].accent}>Arrives</VTag>
              <VHead>Line art only</VHead>
              <VCopy>Uncolored, as it ships.</VCopy>
            </VText>
          </VTile>
          <VTile $tint={threeViews[1].tint} $feature>
            <VGhost $accent={threeViews[1].accent} $big aria-hidden="true">
              02
            </VGhost>
            <VPic $w={170}>
              <TeePhoto slug={slug} name={name} v="sun" width={170} />
            </VPic>
            <VText>
              <VTag $accent={threeViews[1].accent}>In the sun</VTag>
              <VHead>Solar background</VHead>
              <VCopy>Daylight lights the printed background around the art.</VCopy>
            </VText>
          </VTile>
          <VTile $tint={threeViews[2].tint}>
            <VGhost $accent={threeViews[2].accent} aria-hidden="true">
              03
            </VGhost>
            <VPic $w={58}>
              <TeePhoto slug={slug} name={name} v="full" width={58} />
            </VPic>
            <VText>
              <VTag $accent={threeViews[2].accent}>Colored</VTag>
              <VHead>Fully colored</VHead>
              <VCopy>After your markers.</VCopy>
            </VText>
          </VTile>
        </VBento>
      </MobileView>
    </>
  );
}

export function ComparePage() {
  const [printed, setPrinted] = useState<PrintedAnswer>('any');
  const [solar, setSolar] = useState<SolarAnswer>('any');

  const answered = printed !== 'any' || solar !== 'any';
  const result = compareResult(printed, solar);

  const cellBg = (slug: string) => {
    const col = compareColumns.find((c) => c.slug === slug)!;
    if (!answered) return '#FFFFFF';
    return matches(col, printed, solar) ? col.tint : '#FFFFFF';
  };
  const cellColor = (slug: string) => {
    const col = compareColumns.find((c) => c.slug === slug)!;
    return answered && !matches(col, printed, solar) ? '#8A8299' : '#4A4466';
  };

  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.compare} showCta={false} />
      </DesktopView>
      <MobileView>
        <MobileSubHeader
          title="Styles"
          backHref={routes.home}
          backLabel="Back home"
          tone="light"
          active={routes.compare}
        />
      </MobileView>

      <StyleNav aria-label="Style navigation">
        <NavChip href={routes.compare} $active>
          Compare all five
        </NavChip>
        {styles.map((s) => (
          <NavChip key={s.slug} href={routes.style(s.slug)}>
            {s.title}
          </NavChip>
        ))}
      </StyleNav>

      <Head>
        <h1>Compare the five T-shirt styles</h1>
        <Body $size="17px" style={{ marginTop: 12, maxWidth: 760 }}>
          Only two things ever change between styles: what is printed on the shirt, and which markers
          come in the box. Everything else — the tee, the sizes, the care — is the same.
        </Body>
      </Head>

      <Section $pad="0 var(--gutter) 28px">
        <Chooser>
          <div style={{ flex: '1 1 300px', minWidth: 0 }}>
            <H3 as="h2" $size="20px" style={{ marginBottom: 6 }}>
              Find your style in two questions
            </H3>
            <Body $size="15px" style={{ margin: '0 0 16px' }}>
              Answer both and the matching columns below are highlighted.
            </Body>

            <fieldset style={{ border: 'none', padding: 0, margin: '0 0 16px' }}>
              <legend style={{ fontSize: 14, fontWeight: 700, marginBottom: 9, fontFamily: "'Space Grotesk', sans-serif" }}>
                Do you want a design printed on the shirt?
              </legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                {printedOptions.map((o) => (
                  <AnswerChip
                    key={o.value}
                    type="button"
                    aria-pressed={printed === o.value}
                    $active={printed === o.value}
                    onClick={() => setPrinted(o.value)}
                  >
                    {o.label}
                  </AnswerChip>
                ))}
              </div>
            </fieldset>

            <fieldset style={{ border: 'none', padding: 0, margin: 0 }}>
              <legend style={{ fontSize: 14, fontWeight: 700, marginBottom: 9, fontFamily: "'Space Grotesk', sans-serif" }}>
                Do you want a sunlight effect?
              </legend>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                {solarOptions.map((o) => (
                  <AnswerChip
                    key={o.value}
                    type="button"
                    aria-pressed={solar === o.value}
                    $active={solar === o.value}
                    onClick={() => setSolar(o.value)}
                  >
                    {o.label}
                  </AnswerChip>
                ))}
              </div>
            </fieldset>
          </div>

          <ResultCard aria-live="polite">
            <H3 $size="17px" style={{ marginBottom: 8 }}>
              {result.title}
            </H3>
            <Body $size="15px" style={{ margin: '0 0 14px' }}>
              {result.body}
            </Body>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <InkButton as={Link} href={result.href} style={{ minHeight: 46, padding: '0 20px' }}>
                {result.cta}
              </InkButton>
              <OutlineButton
                type="button"
                style={{ minHeight: 46, padding: '0 18px', fontSize: 15 }}
                onClick={() => {
                  setPrinted('any');
                  setSolar('any');
                }}
              >
                Clear answers
              </OutlineButton>
            </div>
          </ResultCard>
        </Chooser>
      </Section>

      <Section $pad="0 var(--gutter) 40px">
        <DesktopView>
          <TableWrap>
            <Table>
              <caption>Side-by-side comparison</caption>
            <thead>
              <tr>
                <th scope="col" style={{ width: 190, background: '#FFFFFF', fontSize: 13, color: '#7A739E', letterSpacing: '0.4px' }}>
                  WHAT CHANGES
                </th>
                {compareColumns.map((c) => (
                  <ColHead key={c.slug} scope="col" $bg={cellBg(c.slug)} $accent={c.accent}>
                    <span style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#7A739E', letterSpacing: '0.4px' }}>
                      {c.num}
                    </span>
                    <Link
                      href={routes.style(c.slug)}
                      style={{
                        display: 'block',
                        marginTop: 5,
                        fontFamily: "'Space Grotesk', sans-serif",
                        fontSize: 16,
                        fontWeight: 700,
                        color: '#1A1730',
                      }}
                    >
                      {c.name}
                    </Link>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 15, fontWeight: 600 }}>{c.price}</span>
                    <span style={{ display: 'block', marginTop: 6, fontSize: 12, fontWeight: 600, color: c.flagColor }}>
                      {c.flag}
                    </span>
                  </ColHead>
                ))}
              </tr>
            </thead>
            <tbody>
              {compareRowLabels.map((label, i) => (
                <tr key={label}>
                  <RowHead scope="row">{label}</RowHead>
                  {compareColumns.map((c) => (
                    <td key={c.slug} style={{ background: cellBg(c.slug), color: cellColor(c.slug) }}>
                      {c.cells[i]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </Table>
          </TableWrap>
        </DesktopView>

        <MobileView>
          <CompareCards>
            {compareColumns.map((col) => (
              <CompareCard key={col.slug} $dim={answered && !matches(col, printed, solar)}>
                <CompareCardHead $tint={col.tint} $accent={col.accent}>
                  <span className="num">{col.num}</span>
                  <Link className="name" href={routes.style(col.slug)}>
                    {col.name}
                  </Link>
                  <span className="price">{col.price}</span>
                  <span className="flag" style={{ color: col.flagColor }}>
                    {col.flag}
                  </span>
                </CompareCardHead>
                <CompareRows>
                  {compareRowLabels.map((label, i) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{col.cells[i]}</dd>
                    </div>
                  ))}
                </CompareRows>
              </CompareCard>
            ))}
          </CompareCards>
        </MobileView>

        <Note style={{ marginTop: 14 }}>
          Prices are the current proposed retail figures and are not final. Available solar colors are
          confirmed per production run.
        </Note>
      </Section>

      <Section $pad="0 var(--gutter) 40px">
        <H2 style={{ marginBottom: 4 }}>What the three views mean</H2>
        <Body $size="15px" $color="#5C5775" style={{ margin: '0 0 16px', maxWidth: 640 }}>
          The same real design in its three states: line art as it ships, the solar background in
          daylight, and the tee once it has been colored in. Styles 1 and 2 ship as the first view.
        </Body>
        <ThreeRealViews />
      </Section>

      <Section $pad="0 var(--gutter) 48px">
        <Grid $cols={3} $gap="20px">
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              Printed solar ink vs solar markers
            </H3>
            <Body>
              Styles 1 and 2 are printed line art: on style 1 the photochromic ink is printed around
              the drawing at manufacture and never inside it, so your coloring stays fixed and the
              background changes. Styles 3 and 4 have no printed solar ink at all — there the markers
              are photochromic, so what reacts to daylight is whatever you drew.
            </Body>
          </Card>
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              Permanent vs reversible color
            </H3>
            <Body>
              Permanent fabric markers (styles 1, 2 and 5) stay exactly as drawn in any light.
              Solar-reactive markers (styles 3 and 4) are near-colorless indoors and reach full color
              in UV light, by design — that effect is reversible, not permanent.
            </Body>
          </Card>
          <Card $pad="26px" $radius="20px">
            <H3 as="h2" $size="19px">
              Still not sure?
            </H3>
            <Body style={{ marginBottom: 14 }}>
              Tell us the age of the wearer, the occasion and whether the sun effect matters, and we
              will point you at one.
            </Body>
            <TextLink as={Link} href={routes.support}>
              Ask our team →
            </TextLink>
          </Card>
        </Grid>
      </Section>

      <PreBand>
        <div style={{ flex: '1 1 440px', minWidth: 0 }}>
          <H2 style={{ fontSize: 30 }}>Pick a design, then pick a style</H2>
          <Body $size="16px" $color="#C9C4E6" style={{ marginTop: 10 }}>
            Every one of the 20 designs can be ordered in the printed styles. The two blank styles ship
            without artwork.
          </Body>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <PrimaryButton as={Link} href={routes.shop} style={{ minHeight: 50, borderRadius: 13 }}>
            Shop 20 designs
          </PrimaryButton>
          <OutlineButton as={Link} href={routes.customPrint} $onDark style={{ minHeight: 50, borderRadius: 13 }}>
            Order in bulk
          </OutlineButton>
        </div>
      </PreBand>

      <SiteFooter />
    </>
  );
}
