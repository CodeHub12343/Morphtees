'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { dur, ease, rise } from '@/styles/motion';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { BrandImage } from '@/components/art/BrandArt';
import { TeePhoto, TeeSwap, TeeToggle } from '@/components/art/TeePhoto';
import {
  Band,
  Body,
  Card,
  Col,
  Eyebrow,
  Grid,
  H1,
  H2,
  H3,
  InkButton,
  Input,
  Label,
  Lede,
  NumBadge,
  OutlineButton,
  Pill,
  PrimaryButton,
  Row,
  Section,
  SolarButton,
  Tag,
  TextLink,
} from '@/components/ui/primitives';
import {
  aiPlans,
  benefits,
  howItWorks,
  KICKSTARTER_CTA,
  KICKSTARTER_URL,
  platformFeatures,
  preorderNote,
  routes,
} from '@/data/site';
import { featured, heroDesign } from '@/data/products';
import { styles } from '@/data/styles';

/* -------------------------------------------------------------- styled */

/**
 * The lifestyle stage.
 *
 * Not a photo sitting politely next to a paragraph: the picture runs off the
 * left edge of the screen and off the top and bottom of the band, the copy sits
 * on the dark field beside it, and the promises strip rides over the bottom
 * edge where the two meet.
 */
const LifeStage = styled.div`
  position: relative;
  display: grid;
  grid-template-columns: minmax(300px, 400px) minmax(0, 1fr);
  gap: 56px;
  align-items: center;
  margin: 0 calc(var(--gutter) * -1);
  padding: 0 var(--gutter) 64px 0;
  background: radial-gradient(120% 140% at 0% 0%, #2d1f63 0%, #140f36 58%, #0b0a1f 100%);
  color: ${({ theme }) => theme.colors.white};
  overflow: hidden;

  ${mq.tablet} {
    grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
    gap: 32px;
  }

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
    padding-bottom: 40px;
  }
`;

const LifePhoto = styled.div`
  align-self: stretch;
  min-height: 540px;
  position: relative;

  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    border-radius: 0;
    object-fit: cover;
    object-position: center 18%;
  }

  /* the photograph dissolving into the field it sits on, rather than a hard cut */
  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, transparent 55%, #140f36 100%);
  }

  ${mq.tablet} {
    min-height: 460px;
  }

  ${mq.mobile} {
    min-height: 340px;
  }
`;

/** The three things the photograph is evidence of. */
const LifePoints = styled.ul`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin: 26px 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 14px 16px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
  }

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    margin-bottom: 3px;
  }

  span {
    font-size: 13px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.lavender};
  }

  /* three columns beside the photo leave about a word per line on a tablet */
  ${mq.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

/** The promises strip, overlapping the bottom edge of the stage. */
const PromiseStrip = styled.div`
  position: absolute;
  left: var(--gutter);
  right: var(--gutter);
  bottom: -26px;
  z-index: 1;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 18px 40px -22px rgba(11, 10, 31, 0.9);

  ${mq.mobile} {
    position: static;
    margin: 24px var(--gutter) 0;
  }
`;

/** The line-art / solar / full-color strip, held at its native width. */
/* The same real design in its three real states, side by side. */
const ViewGrid = styled.ol`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
  max-width: 980px;
  margin: 8px auto 0;
  padding: 0;
  list-style: none;

  ${mq.tablet} {
    gap: 16px;
  }
`;

const ViewCard = styled.li<{ $accent?: boolean }>`
  display: flex;
  flex-direction: column;
  border-radius: 20px;
  padding: 20px 20px 22px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $accent, theme }) =>
    $accent ? 'linear-gradient(168deg, #FFF4D6 0%, #FFE39B 100%)' : theme.colors.white};

  > div:first-child {
    display: flex;
    justify-content: center;
  }
`;

const ViewBadge = styled.span`
  align-self: flex-start;
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.violet};
`;

const ViewCaption = styled.div`
  margin-top: 16px;
  text-align: center;

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 17px;
    color: ${({ theme }) => theme.colors.ink};
  }

  span {
    display: block;
    margin-top: 4px;
    font-size: 14px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const PairFigure = styled.figure`
  margin: 0;
  border-radius: 20px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};

  img {
    border-radius: 0;
  }

  figcaption {
    padding: 14px 16px 16px;
    font-size: 14px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.muted};
  }

  figcaption strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 16px;
    color: ${({ theme }) => theme.colors.ink};
    margin-bottom: 2px;
  }
`;

/** The marker pack beside what comes with it. */
const PackBand = styled.div`
  display: flex;
  gap: 32px;
  align-items: center;
  padding: 28px 32px;
  border-radius: 26px;
  background: #140f36;
  color: ${({ theme }) => theme.colors.white};

  img {
    width: 190px;
    flex: 0 0 auto;
    border-radius: 16px;
  }

  ${mq.mobile} {
    flex-direction: column;
    text-align: center;
  }
`;

const PackTicks = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 7px 13px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const Hero = styled.section`
  display: flex;
  flex-wrap: wrap;
  gap: 48px;
  align-items: center;
  padding: 72px var(--gutter) 64px;
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};

  ${mq.tablet} {
    padding: 48px 28px;
    gap: 32px;
  }
`;

/**
 * The hero writes itself onto the page: each line arrives just after the one
 * above it, and the tee last, so the eye is led down the copy and across to
 * the product rather than hit with all of it at once.
 */
const HeroCopy = styled.div`
  flex: 1 1 440px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;

  > * {
    animation: ${rise} 680ms ${ease.out} both;
  }
  > *:nth-child(1) { animation-delay: 40ms; }
  > *:nth-child(2) { animation-delay: 120ms; }
  > *:nth-child(3) { animation-delay: 200ms; }
  > *:nth-child(4) { animation-delay: 280ms; }
  > *:nth-child(5) { animation-delay: 360ms; }
`;

const HeroStage = styled.div`
  flex: 1 1 440px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;
  animation: ${rise} 760ms ${ease.out} both;
  animation-delay: 260ms;
`;

const StagePanel = styled.div<{ $bg: string }>`
  border-radius: 24px;
  padding: 28px;
  background: ${({ $bg }) => $bg};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  display: flex;
  justify-content: center;
  transition: background ${dur.slow} ${ease.light};
`;

const HeroSub = styled.p`
  font-size: 19px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.lavender};
  max-width: 540px;

  ${mq.tablet} {
    font-size: 17px;
  }
`;

const HeroMeta = styled.p`
  font-size: 14px;
  color: #8f89b8;
`;

const StageNote = styled.p`
  font-size: 13px;
  line-height: 1.5;
  color: #8f89b8;

  strong {
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const SplitPanel = styled.div`
  margin-top: 28px;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 26px 28px;
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
`;

const HeadRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
`;

const ProductCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  overflow: hidden;
  background: ${({ theme }) => theme.colors.white};
  display: flex;
  flex-direction: column;
`;

const Thumb = styled.div<{ $bg: string }>`
  background: ${({ $bg }) => $bg};
  padding: 22px;
  display: flex;
  justify-content: center;
`;

const CardBody = styled.div`
  padding: 18px 20px 22px;
  display: flex;
  flex-direction: column;
  gap: 7px;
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

const PlanList = styled.ul`
  margin: 0;
  padding-left: 20px;
  font-size: 15px;
  line-height: 1.9;
  color: ${({ theme }) => theme.colors.lavender};
  list-style: disc;
`;

const PromoPanel = styled.div`
  flex: 1 1 320px;
  min-width: 0;
  background: ${({ theme }) => theme.colors.navy};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const ThumbRow = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
`;

const Placeholder = styled.div`
  aspect-ratio: 3 / 4;
  border-radius: 12px;
  border: 1px dashed #38326b;
  background: ${({ theme }) => theme.colors.deepPanel};
`;

const DarkChip = styled.span`
  padding: 8px 13px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: #241f4a;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.lavender};
`;

const DarkField = styled.input`
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid #38326b;
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  min-height: 44px;
`;

const TwoUp = styled.section`
  padding: 80px var(--gutter);
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;

  ${mq.tablet} {
    padding: 56px 28px;
    grid-template-columns: minmax(0, 1fr);
  }
`;

const PreorderBand = styled(Band)`
  margin-bottom: 72px;
  background: ${({ theme }) => theme.colors.magenta};
  padding: 48px;
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: center;
  justify-content: space-between;
`;

const BandForm = styled.form`
  flex: 1 1 360px;
  min-width: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const PinkText = styled.p`
  margin: 10px 0 0;
  font-size: 16px;
  line-height: 1.6;
  color: #ffe4f2;
`;

/* ----- the creator-economy showcase: a feature banner over a tile row ----- */

const FeatureBanner = styled(Link)`
  position: relative;
  overflow: hidden;
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 28px;
  align-items: center;
  padding: 36px 40px;
  margin-bottom: 22px;
  border-radius: 26px;
  background: radial-gradient(130% 160% at 0% 0%, #2d1f63 0%, #140f36 60%, #0b0a1f 100%);
  color: ${({ theme }) => theme.colors.white};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
  &:hover h3 {
    text-decoration: underline;
    text-underline-offset: 4px;
  }

  h3 {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 32px;
    line-height: 1.08;
    letter-spacing: -0.6px;
    margin: 12px 0 10px;
  }
  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.lavender};
    max-width: 520px;
  }

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
    padding: 28px;
  }
`;

const FeatureTag = styled.span<{ $accent: string }>`
  display: inline-block;
  padding: 6px 13px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #1a1730;
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.4px;
  text-transform: uppercase;
`;

const FeatureCtaRow = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  font-weight: 700;
  font-size: 15px;
  color: ${({ theme }) => theme.colors.solar};
`;

const FeatureSide = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-content: center;

  span {
    padding: 8px 13px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-size: 13px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.lavender};
  }

  ${mq.mobile} {
    display: none;
  }
`;

const TileGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const FeatureTile = styled(Link)<{ $tint: string; $accent: string }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 190px;
  padding: 22px 20px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
  &:hover strong {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  p {
    margin: 0;
    font-size: 13.5px;
    line-height: 1.5;
    color: #5c5775;
  }
  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 18px;
    line-height: 1.2;
  }
`;

const TileTag = styled.span<{ $accent: string }>`
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const TileCta = styled.span<{ $accent: string }>`
  margin-top: auto;
  padding-top: 8px;
  font-size: 13px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
`;

/* ----------------------------------------------------------- component */

export function HomeDesktop() {
  const [sun, setSun] = useState(true);
  /** The hero shows a real design, so the two states are the same tee. */
  const hero = heroDesign;

  return (
    <>
      <SiteHeader active={routes.home} />

      <Hero>
        <HeroCopy>
          <Pill $bg="#241F4A" $color="#FFC425">
            SOLAR-ACTIVE COLOR ART T-SHIRTS
          </Pill>
          <H1>
            Color Your World.
            <br />
            Watch It Come Alive.
          </H1>
          <HeroSub>
            Create your own wearable masterpiece with MorphTees. Color the artwork with permanent
            fabric markers, step into the sunlight, and the solar-active background printed around
            the design reveals its vibrant colors.
          </HeroSub>
          <Row $gap="14px">
            <PrimaryButton as="a" href={KICKSTARTER_URL} target="_blank" rel="noopener noreferrer">
              {KICKSTARTER_CTA}
            </PrimaryButton>
            <OutlineButton as={Link} href={routes.shop} $onDark>
              Shop 20 Designs
            </OutlineButton>
          </Row>
          <HeroMeta>
            Launching on Kickstarter · Back us early · Kid-safe, non-toxic markers included
          </HeroMeta>
        </HeroCopy>

        <HeroStage>
          <Row $justify="space-between" $gap="12px">
            <strong style={{ fontSize: 14, color: '#C9C4E6' }}>
              {sun
                ? `In sunlight — ${hero.name}, solar background activated`
                : `Indoor view — ${hero.name}, line art ready to color`}
            </strong>
            <SolarButton type="button" onClick={() => setSun((v) => !v)} style={{ padding: '11px 20px', borderRadius: 999, fontSize: 14 }}>
              {sun ? 'Step back inside' : 'Step into the sun'}
            </SolarButton>
          </Row>
          <StagePanel $bg={sun ? '#1B1448' : '#15123A'}>
            <TeeToggle slug={hero.slug} name={hero.name} sun={sun} width={320} />
          </StagePanel>
          <StageNote>
            The solar ink is pre-printed <strong>around</strong> the line art and never enters the
            drawing. Colors you add with permanent markers stay exactly as you drew them, indoors
            and out.
          </StageNote>
          <TextLink
            as={Link}
            href={routes.product(hero.slug)}
            $size="15px"
            style={{ color: '#FFC425' }}
          >
            See {hero.name} →
          </TextLink>
        </HeroStage>
      </Hero>

      <Section id="how" $bg="#F6F5FB">
        <H2>How MorphTees works</H2>
        <Lede>Three steps from a blank line-art tee to wearable artwork that changes in the sun.</Lede>
        <Grid $cols={3} $gap="24px">
          {howItWorks.map((step) => (
            <Card key={step.n}>
              <NumBadge $tint={step.tint}>{step.n}</NumBadge>
              <H3 $size="21px">{step.title}</H3>
              <Body>{step.body}</Body>
            </Card>
          ))}
        </Grid>
        <SplitPanel>
          <Col $basis="300px" $gap="8px">
            <H3 $size="18px">What the solar ink does</H3>
            <Body>
              Photochromic ink is screen-printed into the front print panel during manufacturing,
              around the illustration — never across the whole shirt. UV light in natural sunlight
              switches it from near-invisible to bright color, and it fades back indoors.
            </Body>
          </Col>
          <Col $basis="300px" $gap="8px">
            <H3 $size="18px">What you do</H3>
            <Body>
              You color inside the lines with permanent fabric markers. Markers and solar ink are two
              separate components — you never apply the solar background yourself.
            </Body>
          </Col>
        </SplitPanel>
      </Section>

      <Section $pad="0 var(--gutter) 60px">
        <LifeStage>
          <LifePhoto>
            <BrandImage piece="wearing" radius={0} />
          </LifePhoto>

          <Col $gap="14px" style={{ padding: '64px 0' }}>
            <Pill $bg="rgba(255,196,37,0.14)" $color="#FFC425">
              OUT IN THE SUN
            </Pill>
            <H2 style={{ color: '#FFFFFF', maxWidth: 560 }}>Your artwork, worn outside</H2>
            <Body $size="17px" style={{ color: '#C9C4E6', maxWidth: 580 }}>
              The colors you put inside the lines are permanent and stay exactly as you drew them.
              Everything that changes is the background printed around the drawing — near-invisible
              indoors, bright in daylight, back to normal when you come in.
            </Body>
            <LifePoints>
              <li>
                <strong>You color it</strong>
                <span>Permanent fabric markers, inside the lines.</span>
              </li>
              <li>
                <strong>The sun lights it</strong>
                <span>Only the printed background reacts to daylight.</span>
              </li>
              <li>
                <strong>It resets indoors</strong>
                <span>The backdrop fades back; your work does not.</span>
              </li>
            </LifePoints>
          </Col>

          <PromiseStrip>
            <BrandImage piece="promises" radius={0} />
          </PromiseStrip>
        </LifeStage>
      </Section>

      <Section $bg="#F6F5FB">
        <H2>Three views of one tee</H2>
        <Lede>
          What arrives, what the sun does, and what it looks like once you have colored it in.
        </Lede>
        <ViewGrid>
          <ViewCard>
            <ViewBadge>View 01</ViewBadge>
            <div>
              <TeePhoto slug={heroDesign.slug} name={heroDesign.name} v="lineart" width={260} />
            </div>
            <ViewCaption>
              <strong>Line art only</strong>
              <span>The uncolored tee that arrives in the box.</span>
            </ViewCaption>
          </ViewCard>
          <ViewCard $accent>
            <ViewBadge>View 02</ViewBadge>
            <div>
              <TeePhoto slug={heroDesign.slug} name={heroDesign.name} v="sun" width={260} />
            </div>
            <ViewCaption>
              <strong>Solar background</strong>
              <span>Daylight lights the printed background around the art.</span>
            </ViewCaption>
          </ViewCard>
          <ViewCard>
            <ViewBadge>View 03</ViewBadge>
            <div>
              <TeePhoto slug={heroDesign.slug} name={heroDesign.name} v="full" width={260} />
            </div>
            <ViewCaption>
              <strong>Fully colored</strong>
              <span>Once you color inside the lines with markers.</span>
            </ViewCaption>
          </ViewCard>
        </ViewGrid>
      </Section>

      <Section>
        <H2>Watch it switch</H2>
        <Lede>The same shirt indoors and in daylight, across three themes.</Lede>
        <Grid $cols={3} $tablet={2} $mobile={1} $gap="22px">
          <PairFigure>
            <BrandImage piece="pair-dragon" />
            <figcaption>
              <strong>Straight out of the pack</strong>
              Uncolored line art indoors; outside, the background alone comes alive.
            </figcaption>
          </PairFigure>
          <PairFigure>
            <BrandImage piece="pair-astro" />
            <figcaption>
              <strong>Colored in</strong>
              Your marker colors hold steady. The background does all the changing.
            </figcaption>
          </PairFigure>
          <PairFigure>
            <BrandImage piece="pair-lion" />
            <figcaption>
              <strong>Hidden until it is sunny</strong>
              Indoors the solar ink sits near-invisible around the drawing.
            </figcaption>
          </PairFigure>
        </Grid>

        <PackBand style={{ marginTop: 36 }}>
          <BrandImage piece="marker-set" radius={16} alt="" />
          <Col $gap="8px">
            <H3 $size="24px" style={{ color: '#FFFFFF' }}>
              12 permanent markers in every marker kit
            </H3>
            <Body $size="16px" style={{ color: '#C9C4E6' }}>
              They go on the line art, never on the solar ink — the two are separate components, and
              you never apply the solar background yourself.
            </Body>
            <PackTicks>
              <li>Bold color</li>
              <li>Fabric safe</li>
              <li>Permanent ink</li>
              <li>Long lasting</li>
            </PackTicks>
          </Col>
        </PackBand>
      </Section>

      <Section id="styles">
        <HeadRow>
          <H2>Explore our five T-shirt styles</H2>
          <TextLink as={Link} href={routes.compare} $size="16px">
            Compare all five side by side →
          </TextLink>
        </HeadRow>
        <Lede>
          Every style starts with a premium cotton tee. What changes is the artwork and which pens
          come in the box.
        </Lede>
        <Grid $cols={3} $gap="22px" $mobile={1}>
          {styles.map((st, i) => (
            <Card key={st.slug} $pad="24px">
              <Tag $bg={st.tint}>{`STYLE ${i + 1}`}</Tag>
              <H3>{st.title}</H3>
              <Body>{st.cardBody}</Body>
              <TextLink as={Link} href={routes.style(st.slug)} style={{ marginTop: 'auto' }}>
                Browse this style →
              </TextLink>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section $pad="80px var(--gutter)">
        <HeadRow style={{ marginBottom: 28 }}>
          <H2>Featured designs</H2>
          <TextLink as={Link} href={routes.shop} $size="16px">
            View all 20 designs →
          </TextLink>
        </HeadRow>
        <Grid $cols={4} $tablet={3} $mobile={1} $gap="22px">
          {featured.map((p) => (
            <ProductCard key={p.slug}>
              <Thumb $bg={p.bg}>
                <TeeSwap slug={p.slug} name={p.name} width={186} />
              </Thumb>
              <CardBody>
                <Eyebrow>{p.theme}</Eyebrow>
                <H3 $size="18px">{p.name}</H3>
                <Body $size="14px">{p.blurb}</Body>
                <CardFoot>
                  <TextLink as={Link} href={routes.product(p.slug)} $size="14px">
                    View product
                  </TextLink>
                </CardFoot>
              </CardBody>
            </ProductCard>
          ))}
        </Grid>
      </Section>

      <Band>
        <Row $gap="40px" $align="center">
          <Col $basis="420px" $gap="18px">
            <Pill $bg="#2E7BFF" $color="#FFFFFF">
              AI CREATION PORTAL
            </Pill>
            <H2>Describe it. We draw it. You color it.</H2>
            <Body $size="17px" $color="#C9C4E6">
              Type an idea, pick a theme, and generate line-art concepts built for coloring. Preview
              them on a tee, then save the design or send it to our team for printing.
            </Body>
            <PlanList>
              {aiPlans.map((plan) => (
                <li key={plan.name}>
                  {plan.name} — {plan.price}
                  {plan.kind === 'HUMAN' ? ', drawn by our design team' : ''}
                </li>
              ))}
            </PlanList>
            <SolarButton as={Link} href={routes.portal} style={{ alignSelf: 'flex-start' }}>
              Open the AI Creation Portal
            </SolarButton>
          </Col>

          <PromoPanel>
            <Label htmlFor="idea" $onDark>
              Describe your artwork
            </Label>
            <DarkField
              id="idea"
              type="text"
              defaultValue="A friendly dragon reading under the stars"
            />
            <Row $gap="8px">
              {['Fantasy', 'Space', 'Wildlife', 'Dinosaurs'].map((t) => (
                <DarkChip key={t}>{t}</DarkChip>
              ))}
            </Row>
            <ThumbRow>
              <Placeholder />
              <Placeholder />
              <Placeholder />
            </ThumbRow>
            <Body $size="12px" $color="#7A739E">
              Prototype preview — generation is not connected in this design.
            </Body>
          </PromoPanel>
        </Row>
      </Band>

      <Section id="create-sell" $bg="#F6F5FB">
        <HeadRow>
          <H2>More ways to create, sell &amp; partner</H2>
          <TextLink as={Link} href={routes.marketplace} $size="16px">
            Explore the marketplace →
          </TextLink>
        </HeadRow>
        <Lede>
          Beyond our own designs — a creator economy, brand partnerships and a global manufacturing
          opportunity, all in one place.
        </Lede>

        {(() => {
          const feature = platformFeatures.find((f) => f.feature) ?? platformFeatures[0];
          const tiles = platformFeatures.filter((f) => !f.feature);
          return (
            <>
              <FeatureBanner href={feature.href}>
                <div>
                  <FeatureTag $accent={feature.accent}>{feature.tag}</FeatureTag>
                  <h3>{feature.title}</h3>
                  <p>{feature.body}</p>
                  <FeatureCtaRow>
                    {feature.cta} <span aria-hidden="true">→</span>
                  </FeatureCtaRow>
                </div>
                <FeatureSide aria-hidden="true">
                  {tiles.map((t) => (
                    <span key={t.key}>{t.tag}</span>
                  ))}
                </FeatureSide>
              </FeatureBanner>

              <TileGrid>
                {tiles.map((t) => (
                  <FeatureTile key={t.key} href={t.href} $tint={t.tint} $accent={t.accent}>
                    <TileTag $accent={t.accent}>{t.tag}</TileTag>
                    <strong>{t.title}</strong>
                    <p>{t.body}</p>
                    <TileCta $accent={t.accent}>{t.cta} →</TileCta>
                  </FeatureTile>
                ))}
              </TileGrid>
            </>
          );
        })()}
      </Section>

      <Section>
        <H2 style={{ marginBottom: 28 }}>Why families choose MorphTees</H2>
        <Grid $cols={5} $tablet={3} $mobile={1} $gap="18px">
          {benefits.map((b) => (
            <Card key={b.title} $pad="22px" $radius="18px">
              <span
                aria-hidden="true"
                style={{ width: 34, height: 34, borderRadius: 10, background: b.tint }}
              />
              <H3 $size="16px">{b.title}</H3>
              <Body $size="14px">{b.body}</Body>
            </Card>
          ))}
        </Grid>
      </Section>

      <TwoUp>
        <Card id="custom" $bg="#FFF9E8" $pad="32px" $radius="22px" $gap="14px">
          <H2 as="h2" style={{ fontSize: 26 }}>
            Custom printing &amp; bulk quotes
          </H2>
          <Body $size="16px">
            Upload your own artwork or an AI design, choose a style, quantity and size split, and our
            team reviews it and sends you a quotation. Prices are not generated automatically.
          </Body>
          <InkButton as={Link} href={routes.customPrint} style={{ alignSelf: 'flex-start' }}>
            Request a printing quote
          </InkButton>
        </Card>
        <Card id="support" $bg="#EEF4FF" $pad="32px" $radius="22px" $gap="14px">
          <H2 as="h2" style={{ fontSize: 26 }}>
            Need help with a design idea?
          </H2>
          <Body $size="16px">
            Send our designers your idea in your own words, attach reference images, and pick the
            kind of help you want. We reply with concepts you can approve before printing.
          </Body>
          <InkButton as={Link} href={routes.support} style={{ alignSelf: 'flex-start' }}>
            Talk to our design team
          </InkButton>
        </Card>
      </TwoUp>

      <PreorderBand>
        <div style={{ flex: '1 1 420px', minWidth: 0 }}>
          <H2 style={{ fontSize: 32 }}>Pre-order the first MorphTees run</H2>
          <PinkText>Reserve your kit now. {preorderNote}</PinkText>
        </div>
        <BandForm
          onSubmit={(e) => {
            e.preventDefault();
          }}
        >
          <Label htmlFor="email" style={{ flex: '1 1 100%', color: '#FFE4F2' }}>
            Email address
          </Label>
          <Input id="email" type="email" placeholder="you@example.com" style={{ flex: '1 1 200px', border: 'none' }} />
          <InkButton type="submit">Join the pre-order list</InkButton>
        </BandForm>
      </PreorderBand>

      <SiteFooter />
    </>
  );
}
