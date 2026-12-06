'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { TeeArt } from '@/components/art/TeeArt';
import { BrandImage } from '@/components/art/BrandArt';
import { MobileFooter, MobileSubHeader } from '@/components/layout/MobileChrome';
import {
  Body,
  H3,
  NumBadge,
  Rail,
  Sheet,
  StickyBar,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';

const Stage = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 0 18px 34px;
`;

const Hero = styled.h1`
  font-size: 36px;
  line-height: 1.1;
  letter-spacing: -1px;
  margin: 18px 0 16px;

  span {
    color: ${({ theme }) => theme.colors.solar};
  }
`;

const StatePanel = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  border-radius: 24px;
  background: #15123a;
  padding: 16px;
  text-align: center;
`;

const Badge = styled.span`
  display: inline-block;
  padding: 5px 12px;
  border-radius: 99px;
  background: rgba(255, 196, 37, 0.14);
  color: ${({ theme }) => theme.colors.solar};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.4px;
`;

const Tabs = styled.div`
  display: flex;
  gap: 8px;
  margin-top: 14px;
`;

const Tab = styled.button<{ $active: boolean }>`
  flex: 1 1 0;
  min-height: ${({ theme }) => theme.layout.touch};
  border-radius: 99px;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.darkBorder)};
  background: ${({ $active, theme }) => ($active ? theme.colors.white : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.lavender)};
  font-size: 14px;
  font-weight: 600;
`;

const Quote = styled.blockquote`
  margin: 0;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 24px;
  line-height: 1.35;
  letter-spacing: -0.5px;

  mark {
    background: #fff4d6;
    color: inherit;
    padding: 0 4px;
    border-radius: 4px;
  }
`;

const FactRow = styled.div<{ $bg: string }>`
  display: flex;
  gap: 14px;
  align-items: flex-start;
  padding: 16px;
  border-radius: 18px;
  background: ${({ $bg }) => $bg};
`;

const DarkBlock = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  border-radius: 24px;
  padding: 22px 18px;
`;

const SwatchGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
  margin-top: 16px;
`;

const Swatch = styled.div`
  text-align: center;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.lavenderDim};

  span {
    display: block;
    height: 44px;
    border-radius: 14px;
    margin-bottom: 6px;
  }
`;

const ValueCard = styled.article`
  flex: 0 0 auto;
  width: 232px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  padding: 18px;
  background: ${({ theme }) => theme.colors.white};
`;

const MadeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
`;

const MadeTile = styled.div<{ $bg: string }>`
  border-radius: 18px;
  background: ${({ $bg }) => $bg};
  padding: 16px;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.4;
  min-height: 86px;
  display: flex;
  align-items: flex-end;
`;

const CtaCard = styled.div`
  background: ${({ theme }) => theme.colors.violetPanel};
  color: ${({ theme }) => theme.colors.white};
  border-radius: 24px;
  padding: 24px 20px;
`;

const CtaLink = styled(Link)<{ $solid?: boolean }>`
  min-height: ${({ theme }) => theme.layout.touch};
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 99px;
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  background: ${({ $solid, theme }) => ($solid ? theme.colors.magenta : 'transparent')};
  color: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ $solid, theme }) => ($solid ? theme.colors.magenta : 'rgba(255,255,255,0.4)')};

  &:hover {
    text-decoration: none;
  }
`;

const BarLink = styled(Link)<{ $solid?: boolean }>`
  flex: 1 1 0;
  min-height: ${({ theme }) => theme.layout.touch};
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 99px;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  background: ${({ $solid, theme }) => ($solid ? theme.colors.magenta : theme.colors.white)};
  color: ${({ $solid, theme }) => ($solid ? theme.colors.white : theme.colors.ink)};
  border: 1px solid ${({ $solid, theme }) => ($solid ? theme.colors.magenta : theme.colors.borderStrong)};

  &:hover {
    text-decoration: none;
  }
`;

const Stack = styled.div<{ $gap?: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap ?? '26px'};
`;

const FACTS: { tint: string; title: string; body: string }[] = [
  {
    tint: '#F6F5FB',
    title: 'Printed at the factory',
    body:
      'The solar-active ink is applied during manufacture. Nobody paints it on at home, and it is not one of the markers.',
  },
  {
    tint: '#FFE9F4',
    title: 'Around the drawing, never inside it',
    body:
      'It surrounds the line art so the illustration stays clear and easy to color between the lines.',
  },
  {
    tint: '#FFF4D6',
    title: 'Ultraviolet light flips the switch',
    body:
      'Near-invisible indoors. In daylight the pigment turns colour, then fades back out of the sun.',
  },
  {
    tint: '#E4FBF6',
    title: 'Your coloring stays put',
    body:
      'The permanent fabric markers in the box do not react to sunlight — what you drew is what stays.',
  },
];

const COLOR_FAMILIES: [string, string][] = [
  ['Red', '#EF4444'],
  ['Pink', '#F472B6'],
  ['Magenta', '#DB2777'],
  ['Orange', '#F97316'],
  ['Yellow', '#FACC15'],
  ['Green', '#22C55E'],
  ['Blue', '#3B82F6'],
  ['Purple', '#8B5CF6'],
];

const VALUES = [
  {
    title: 'Creativity you can wear',
    body: 'The drawing leaves the folder and goes out into the day.',
  },
  {
    title: 'Honest about the science',
    body: 'We say exactly which component reacts to sunlight, on every page.',
  },
  {
    title: 'Safe in family hands',
    body: 'Family-friendly permanent markers, plus care instructions in the box.',
  },
];

const MADE_FOR: [string, string][] = [
  ['Rainy afternoons', '#F1EDFF'],
  ['Birthday parties', '#FFF1E6'],
  ['Classrooms & camps', '#E9FBF1'],
  ['Teams & clubs', '#E6FBFA'],
];

export function AboutMobile() {
  const [sun, setSun] = useState(false);

  return (
    <>
      <Stage>
        <MobileSubHeader
          title="About"
          backHref={routes.home}
          backLabel="Back to the homepage"
          active={routes.about}
          right={
            <Link href={routes.shop} aria-label="Shop the collection" style={{ color: '#EDEBFA' }}>
              ⌂
            </Link>
          }
        />

        <Hero>
          A T-shirt
          <br />
          that waits
          <br />
          for the <span>sun.</span>
        </Hero>
        <Body $size="14px" $color="#A9A2D0" style={{ marginBottom: 20 }}>
          Made by Creative Design Networks: printed line art, solar-active ink around it, and
          permanent markers in the box.
        </Body>

        <StatePanel>
          <Badge>{sun ? 'IN SUNLIGHT' : 'INDOORS'}</Badge>
          <div style={{ marginTop: 12 }}>
            <TeeArt
              width={196}
              label={
                sun
                  ? 'The tee in sunlight: the printed background around the line art has turned colour'
                  : 'The tee indoors: coloured line art on a plain shirt'
              }
              auraOpacity={sun ? 0.85 : 0}
              colored
              fills={{ planet: '#FDBA74', rocket: '#FCA5A5', star: '#FDE68A' }}
              printPanel
            />
          </div>
          <Tabs role="group" aria-label="Lighting">
            <Tab type="button" $active={!sun} aria-pressed={!sun} onClick={() => setSun(false)}>
              Indoors
            </Tab>
            <Tab type="button" $active={sun} aria-pressed={sun} onClick={() => setSun(true)}>
              In sunlight
            </Tab>
          </Tabs>
          <Body $size="12px" $color="#A9A2D0" style={{ marginTop: 12 }}>
            Only the background changes. The marker coloring stays exactly as it was drawn.
          </Body>
        </StatePanel>
      </Stage>

      <Sheet>
        <Stack $gap="40px">
          <Quote>
            Children draw constantly, and almost none of it gets worn. We think a drawing should be{' '}
            <mark>worn, not filed.</mark>
          </Quote>

          <figure style={{ margin: 0 }}>
            <BrandImage piece="steps" radius={16} />
            <figcaption
              style={{ marginTop: 8, fontSize: 12.5, lineHeight: 1.5, color: '#7A739E' }}
            >
              Printed line art, your markers, then daylight. Only the third step changes anything
              about the background.
            </figcaption>
          </figure>

          <div>
            <H3 as="h2" $size="20px">
              How the solar ink works
            </H3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
              {FACTS.map((f, i) => (
                <FactRow key={f.title} $bg={f.tint}>
                  <NumBadge $tint="#FFFFFF">{String(i + 1).padStart(2, '0')}</NumBadge>
                  <div>
                    <strong style={{ fontSize: 15 }}>{f.title}</strong>
                    <Body $size="13px" style={{ marginTop: 5 }}>
                      {f.body}
                    </Body>
                  </div>
                </FactRow>
              ))}
            </div>
          </div>

          <DarkBlock>
            <H3 as="h2" $size="19px" style={{ color: '#FFFFFF' }}>
              Photochromic color families
            </H3>
            <Body $size="13px" $color="#A9A2D0" style={{ marginTop: 8 }}>
              The families the printed background can use. Which ones appear is listed on each
              design&apos;s page.
            </Body>
            <SwatchGrid>
              {COLOR_FAMILIES.map(([name, hex]) => (
                <Swatch key={name}>
                  <span style={{ background: hex }} aria-hidden="true" />
                  {name}
                </Swatch>
              ))}
            </SwatchGrid>
          </DarkBlock>

          <div>
            <H3 as="h2" $size="20px">
              What we hold to
            </H3>
            <Rail $pad="14px 18px 6px">
              {VALUES.map((v) => (
                <ValueCard key={v.title}>
                  <strong style={{ fontSize: 15 }}>{v.title}</strong>
                  <Body $size="13px" style={{ marginTop: 6 }}>
                    {v.body}
                  </Body>
                </ValueCard>
              ))}
            </Rail>
          </div>

          <div>
            <H3 as="h2" $size="20px" style={{ marginBottom: 14 }}>
              Made for
            </H3>
            <MadeGrid>
              {MADE_FOR.map(([label, bg]) => (
                <MadeTile key={label} $bg={bg}>
                  {label}
                </MadeTile>
              ))}
            </MadeGrid>
          </div>

          <CtaCard>
            <H3 as="h2" $size="21px" style={{ color: '#FFFFFF' }}>
              Start with a design, or send us yours
            </H3>
            <Body $size="13px" $color="#C9C4E6" style={{ margin: '10px 0 18px' }}>
              Final pricing and timing are confirmed by our team before anything is charged.
            </Body>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <CtaLink href={routes.shop} $solid>
                Shop the collection
              </CtaLink>
              <CtaLink href={routes.customPrint}>Request a bulk quote</CtaLink>
            </div>
          </CtaCard>
        </Stack>
      </Sheet>

      <StickyBar>
        <BarLink href={routes.compare}>Compare styles</BarLink>
        <BarLink href={routes.shop} $solid>
          Shop 20 designs
        </BarLink>
      </StickyBar>

      <div style={{ padding: '0 18px' }}>
        <MobileFooter />
      </div>
    </>
  );
}
