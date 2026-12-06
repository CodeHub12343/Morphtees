'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { TeeArt } from '@/components/art/TeeArt';
import { BrandImage } from '@/components/art/BrandArt';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import {
  Band,
  Body,
  Card,
  Eyebrow,
  Grid,
  H1,
  H2,
  H3,
  Lede,
  Pill,
  Section,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';

const Hero = styled.section`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 64px var(--gutter);
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: center;

  ${mq.tablet} {
    padding: 44px 28px;
    gap: 28px;
  }
`;

const HeroCopy = styled.div`
  flex: 1 1 440px;
  min-width: 0;

  h1 {
    font-size: 46px;
  }

  ${mq.tablet} {
    h1 {
      font-size: 34px;
    }
  }
`;

const Figures = styled.div`
  flex: 1 1 360px;
  min-width: 0;
  display: flex;
  gap: 18px;
`;

const Figure = styled.figure<{ $bg: string }>`
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ $bg }) => $bg};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  padding: 20px 16px 16px;
  text-align: center;

  figcaption {
    margin-top: 10px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.lavenderDim};
  }
`;

const Split = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 36px;
  align-items: flex-start;
`;

const Essay = styled.div`
  flex: 1 1 460px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Panel = styled.div`
  flex: 1 1 360px;
  min-width: 0;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 30px;

  ul {
    margin: 16px 0 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 13px;
  }
  li {
    font-size: 15px;
    line-height: 1.6;
    color: #4a4466;
    padding-left: 24px;
    position: relative;
  }
  li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 8px;
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.solar};
  }
`;

const CtaBand = styled(Band)`
  background: ${({ theme }) => theme.colors.violetPanel};
  color: ${({ theme }) => theme.colors.white};
  padding: 48px;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: center;
  justify-content: space-between;

  ${mq.tablet} {
    padding: 32px 24px;
  }
`;

const BandLink = styled(Link)<{ $solid?: boolean }>`
  min-height: ${({ theme }) => theme.layout.touch};
  display: inline-flex;
  align-items: center;
  padding: 0 26px;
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

const VALUES = [
  {
    title: 'Creativity you can wear',
    tint: '#FFE9F4',
    body:
      'A finished drawing usually ends up in a folder. Ours ends up on a chest, in a playground, at a party — coloured in by the person wearing it.',
  },
  {
    title: 'Honest about the science',
    tint: '#E7F0FF',
    body:
      'Photochromic ink is printed during manufacture, around the illustration. We say exactly what reacts to sunlight and what does not, on every product page.',
  },
  {
    title: 'Safe in family hands',
    tint: '#FFF4D6',
    body:
      'Kits ship with permanent fabric markers chosen for family use, plus care instructions so the coloring survives the wash.',
  },
];

const SOLAR_FACTS = [
  'The solar-active (photochromic) background is printed during manufacture — nobody applies it at home.',
  'It sits around the illustration and never inside it, so the line art stays clear to color.',
  'Indoors it is near-invisible. Ultraviolet light in daylight switches the pigment on.',
  'Out of direct sun the colour fades back on its own, ready for the next time.',
  'Your marker coloring is permanent: it stays exactly as you drew it, in sun or shade.',
];

export function AboutDesktop() {
  const [sun, setSun] = useState(true);

  return (
    <>
      <SiteHeader active={routes.about} />

      <Hero>
        <HeroCopy>
          <Eyebrow $color="#FFC425">About MorphTees</Eyebrow>
          <H1 style={{ marginTop: 14 }}>A T-shirt that waits for the sun</H1>
          <Lede $color="#C9C4E6" $max="540px" style={{ marginTop: 16 }}>
            MorphTees is made by Creative Design Networks. We print line art on premium cotton tees,
            surround it with solar-active ink, and send permanent fabric markers in the box so the
            drawing becomes the wearer&apos;s own.
          </Lede>
        </HeroCopy>

        <Figures>
          <Figure $bg="#15123A">
            <TeeArt width={180} label="The tee indoors: line art ready to color" auraOpacity={0} printPanel />
            <figcaption>Indoors — line art, ready to color</figcaption>
          </Figure>
          <Figure $bg="#15123A">
            <TeeArt
              width={180}
              label="The same tee in sunlight: the printed background around the line art has turned colour"
              auraOpacity={0.85}
              printPanel
            />
            <figcaption>In sunlight — the printed background wakes up</figcaption>
          </Figure>
        </Figures>
      </Hero>

      <Section>
        <Split>
          <Essay>
            <H2>The creativity behind MorphTees</H2>
            <Body $size="17px">
              Creative Design Networks started MorphTees around a simple observation: children draw
              constantly, and almost none of it gets worn. Paper gets filed, photographed, or lost. A
              T-shirt gets chosen in the morning and shown off all day. So we moved the drawing onto
              the shirt and handed over the pens.
            </Body>
            <Body $size="17px">
              The second half of the idea is the sunlight. Photochromic pigment printed around each
              illustration means the tee has two looks — the quiet indoor version the wearer coloured
              in, and the version that blooms the moment they step outside. The coloring is theirs
              and permanent; the background is ours and reversible. Together they make a garment that
              behaves differently depending on where you are standing.
            </Body>
          </Essay>

          <Panel>
            <H3 as="h2" $size="21px">
              How the solar-active technology works
            </H3>
            <ul>
              {SOLAR_FACTS.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Body $size="14px" style={{ marginTop: 18 }}>
              Photochromic pigments come in families — reds, pinks, magentas, oranges, yellows,
              greens, blues and purples. Which families appear on a given design is listed on that
              design&apos;s page.
            </Body>
            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button
                type="button"
                onClick={() => setSun(false)}
                aria-pressed={!sun}
                style={{
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 99,
                  border: '1px solid #D6D2EC',
                  background: sun ? '#FFFFFF' : '#1A1730',
                  color: sun ? '#5C5775' : '#FFFFFF',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                Indoors
              </button>
              <button
                type="button"
                onClick={() => setSun(true)}
                aria-pressed={sun}
                style={{
                  minHeight: 44,
                  padding: '0 16px',
                  borderRadius: 99,
                  border: '1px solid #D6D2EC',
                  background: sun ? '#1A1730' : '#FFFFFF',
                  color: sun ? '#FFFFFF' : '#5C5775',
                  fontSize: 14,
                  fontWeight: 600,
                }}
              >
                In sunlight
              </button>
            </div>
            <div style={{ textAlign: 'center', marginTop: 16 }}>
              <TeeArt
                width={190}
                label={
                  sun
                    ? 'Tee in sunlight: colour around the line art'
                    : 'Tee indoors: line art on a plain shirt'
                }
                auraOpacity={sun ? 0.8 : 0}
                colored
                printPanel
              />
            </div>
          </Panel>
        </Split>
      </Section>

      <Section $bg="#F6F5FB">
        <H2>From printed sheet to sunlit shirt</H2>
        <Lede $max="640px" style={{ marginTop: 12, marginBottom: 28 }}>
          Three steps, and only the last one is the sun&rsquo;s doing.
        </Lede>
        <figure style={{ margin: 0, maxWidth: 820 }}>
          <BrandImage piece="steps" radius={18} />
        </figure>
        <figure style={{ margin: '28px 0 0', maxWidth: 820 }}>
          <BrandImage piece="pair-lion" radius={18} />
          <figcaption style={{ marginTop: 10, fontSize: 14, color: '#5C5775' }}>
            The same colored tee indoors and in daylight. The marker work is unchanged; the solar
            ink around it is what wakes up.
          </figcaption>
        </figure>
      </Section>

      <Section $bg="#F6F5FB">
        <H2>Our mission</H2>
        <Lede $max="640px" style={{ marginTop: 12, marginBottom: 32 }}>
          Three things we hold to, in the product and in how we describe it.
        </Lede>
        <Grid $cols={3} $tablet={3} $mobile={1} $gap="20px">
          {VALUES.map((v) => (
            <Card key={v.title} $gap="14px">
              <Pill $bg={v.tint} $color="#1A1730">
                {v.title}
              </Pill>
              <Body $size="15px">{v.body}</Body>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section>
        <CtaBand>
          <div>
            <H2 style={{ color: '#FFFFFF' }}>Made for families, classrooms and clubs</H2>
            <Body $size="16px" $color="#C9C4E6" style={{ marginTop: 10, maxWidth: 520 }}>
              Start with one of the 20 designs, or send us your own artwork for a bulk run. Final
              pricing and timing are confirmed by our team before anything is charged.
            </Body>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <BandLink href={routes.shop} $solid>
              Shop the collection
            </BandLink>
            <BandLink href={routes.customPrint}>Request a bulk quote</BandLink>
          </div>
        </CtaBand>
      </Section>

      <SiteFooter />
    </>
  );
}
