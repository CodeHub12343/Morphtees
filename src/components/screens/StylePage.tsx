'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { MobileSubHeader } from '@/components/layout/MobileChrome';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { TeeArt } from '@/components/art/TeeArt';
import { TeeSwap } from '@/components/art/TeePhoto';
import {
  Band,
  Body,
  Card,
  Grid,
  H2,
  H3,
  InkButton,
  OutlineButton,
  Pill,
  PrimaryButton,
  Section,
  SolarButton,
  TextLink,
} from '@/components/ui/primitives';
import { routes, preorderNote } from '@/data/site';
import { styles, sunCopy, type StyleDef } from '@/data/styles';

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
    overflow-x: auto;
    flex-wrap: nowrap;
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

const Hero = styled.section<{ $tint: string }>`
  padding: 52px var(--gutter);
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
  align-items: center;
  background: ${({ $tint }) => $tint};

  ${mq.tablet} {
    padding: 36px 28px;
    gap: 24px;
  }
  ${mq.mobile} {
    padding: 28px 18px;
  }
`;

const HeroCopy = styled.div`
  flex: 1 1 440px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 16px;

  h1 {
    font-size: 46px;
    letter-spacing: -1.2px;
    line-height: 1.05;
  }

  ${mq.tablet} {
    h1 {
      font-size: 34px;
    }
  }
  ${mq.mobile} {
    h1 {
      font-size: 30px;
      letter-spacing: -0.9px;
    }
  }
`;

const PriceLine = styled.p`
  display: flex;
  gap: 12px;
  align-items: baseline;
  flex-wrap: wrap;

  strong {
    font-size: 28px;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
  span {
    font-size: 14px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const BoxPanel = styled.div`
  flex: 1 1 380px;
  min-width: 0;
  background: ${({ theme }) => theme.colors.white};
  border-radius: 24px;
  padding: 26px;
  border: 1px solid ${({ theme }) => theme.colors.border};

  ul {
    margin: 0;
    padding-left: 20px;
    font-size: 15px;
    line-height: 1.95;
    color: #4a4466;
    list-style: disc;
  }
`;

const CompareRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  align-items: stretch;
`;

const Figure = styled.figure<{ $bg: string }>`
  flex: 1 1 300px;
  min-width: 0;
  margin: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  padding: 26px;
  background: ${({ $bg }) => $bg};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  transition: background 0.3s ease;
`;

const Caption = styled.figcaption<{ $color: string }>`
  font-size: 14px;
  font-weight: 600;
  color: ${({ $color }) => $color};
  text-align: center;
`;

const RulePanel = styled.div`
  flex: 1 1 260px;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const FaqItem = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.surfaceAlt};
  padding: 18px 0;
`;

const FaqLayout = styled.section`
  padding: 0 var(--gutter) 56px;
  display: flex;
  flex-wrap: wrap;
  gap: 36px;

  ${mq.tablet} {
    padding: 0 28px 40px;
  }
  ${mq.mobile} {
    padding: 0 18px 32px;
    gap: 24px;
  }
`;

const Aside = styled.aside`
  flex: 1 1 300px;
  min-width: 0;
  max-width: 380px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  padding: 26px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  flex-direction: column;
  gap: 14px;

  ${mq.mobile} {
    max-width: none;
  }
`;

const OtherLink = styled(Link)`
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 14px;
  border-radius: 13px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  text-decoration: none;
  color: ${({ theme }) => theme.colors.ink};
  font-size: 14px;
  font-weight: 600;

  span {
    color: ${({ theme }) => theme.colors.muted};
    font-weight: 500;
  }
  &:hover {
    text-decoration: none;
  }
`;

const DesignCard = styled.article`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 18px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.white};
  display: flex;
  flex-direction: column;
`;

const DesignThumb = styled.div<{ $bg: string }>`
  background: ${({ $bg }) => $bg};
  padding: 18px;
  display: flex;
  justify-content: center;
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

export function StylePage({ style }: { style: StyleDef }) {
  // Styles with a sunlight state open on the daylight view, as the canvas does.
  const [sun, setSun] = useState(true);
  const copy = sunCopy(style.sun, style.blank);
  const others = styles.filter((s) => s.slug !== style.slug);

  const sunny = style.sun !== 'none' && sun;
  const stageBg = style.sun !== 'none' && sun ? '#140F36' : '#F6F5FB';
  const capColor = style.sun !== 'none' && sun ? '#C9C4E6' : '#4A4466';

  /** Left figure: indoors / before. Right figure: in sunlight / after coloring. */
  const lineArt = style.blank ? 'free' : 'rocket';

  const leftArt =
    style.sun === 'background' ? (
      <TeeArt width={260} label={`${style.title} indoors`} lineArt={lineArt} colored auraOpacity={0} />
    ) : style.sun === 'strokes' ? (
      style.blank ? (
        <TeeArt width={260} label={`${style.title} indoors`} lineArt="free" stroke="#B9B3D6" strokeOpacity={0.55} reacts="strokes" />
      ) : (
        <TeeArt
          width={260}
          label={`${style.title} indoors`}
          lineArt="rocket"
          colored
          fills={{ planet: '#F3F0FF', rocket: '#F3F0FF', star: '#F3F0FF' }}
          reacts="strokes"
        />
      )
    ) : style.blank ? (
      <TeeArt width={260} label={`${style.title} before drawing`} lineArt="free" stroke="#D6D2EC" strokeOpacity={0.5} reacts="none" />
    ) : (
      <TeeArt width={260} label={`${style.title} before coloring`} lineArt="rocket" reacts="none" />
    );

  const rightArt =
    style.sun === 'background' ? (
      <TeeArt
        width={260}
        label={`${style.title} in sunlight`}
        lineArt={lineArt}
        colored
        auraOpacity={sun ? 0.9 : 0.12}
      />
    ) : style.sun === 'strokes' ? (
      style.blank ? (
        <TeeArt
          width={260}
          label={`${style.title} in sunlight`}
          lineArt="free"
          stroke={sun ? '#FF2D95' : '#C9C2E6'}
          strokeOpacity={sun ? 1 : 0.4}
          reacts="strokes"
        />
      ) : (
        <TeeArt
          width={260}
          label={`${style.title} in sunlight`}
          lineArt="rocket"
          colored
          fills={
            sun
              ? { planet: '#FDBA74', rocket: '#F9A8D4', star: '#FDE68A' }
              : { planet: '#F3F0FF', rocket: '#F3F0FF', star: '#F3F0FF' }
          }
          reacts="strokes"
        />
      )
    ) : style.blank ? (
      <TeeArt width={260} label={`${style.title} after drawing`} lineArt="free" stroke="#FF2D95" reacts="none" />
    ) : (
      <TeeArt width={260} label={`${style.title} after coloring`} lineArt="rocket" colored reacts="none" />
    );

  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.compare} showCta={false} />
      </DesktopView>
      <MobileView>
        <MobileSubHeader
          title="Styles"
          backHref={routes.compare}
          backLabel="Back to compare"
          tone="light"
          active={routes.compare}
        />
      </MobileView>

      <StyleNav aria-label="Style navigation">
        <NavChip href={routes.compare}>Compare all five</NavChip>
        {styles.map((s) => (
          <NavChip key={s.slug} href={routes.style(s.slug)} $active={s.slug === style.slug}>
            {s.title}
          </NavChip>
        ))}
      </StyleNav>

      <Hero $tint={style.tint}>
        <HeroCopy>
          <Pill $bg="#FFFFFF">{style.num}</Pill>
          <h1>{style.title}</h1>
          <Body $size="18px" $color="#4A4466" style={{ maxWidth: 560 }}>
            {style.tagline}
          </Body>
          <PriceLine>
            <strong>{style.price}</strong>
            <span>Proposed retail price · pre-order</span>
          </PriceLine>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 4 }}>
            <InkButton as={Link} href={routes.shop} style={{ minHeight: 52, padding: '0 28px', fontSize: 16 }}>
              Browse this style
            </InkButton>
            <OutlineButton
              as={Link}
              href={routes.customPrint}
              style={{ minHeight: 52, padding: '0 24px', borderColor: '#1A1730' }}
            >
              Order in bulk
            </OutlineButton>
          </div>
        </HeroCopy>

        <BoxPanel>
          <H3 as="h2" $size="19px" style={{ marginBottom: 14 }}>
            In the box
          </H3>
          <ul>
            {style.includes.map(([title]) => (
              <li key={title}>{title}</li>
            ))}
          </ul>
          <Body $size="13px" style={{ marginTop: 14 }}>
            Sizes Youth S to Adult XL. Add-ons where available: additional solar color +$10, premium
            marker upgrade +$10, custom name or message +$9.99.
          </Body>
        </BoxPanel>
      </Hero>

      <Section $pad="56px var(--gutter)">
        <H2 style={{ fontSize: 34, marginBottom: 8 }}>
          {style.sun === 'none' ? 'Before and after coloring' : 'Indoors and in daylight'}
        </H2>
        <Body $size="16px" style={{ margin: '0 0 26px', maxWidth: 680 }}>
          {copy.explain}
        </Body>
        <CompareRow>
          <Figure $bg="#F6F5FB">
            <div>{leftArt}</div>
            <Caption $color="#4A4466">{copy.leftCap}</Caption>
          </Figure>
          <Figure $bg={stageBg}>
            <div>{rightArt}</div>
            <Caption $color={capColor}>{copy.rightCap}</Caption>
          </Figure>
          <RulePanel>
            <H3 $size="19px">The rule that never changes</H3>
            <Body>{style.note}</Body>
            {style.sun !== 'none' && (
              <SolarButton
                type="button"
                onClick={() => setSun((v) => !v)}
                style={{ marginTop: 'auto', minHeight: 48, borderRadius: 13, fontSize: 15 }}
              >
                {sunny ? 'Show the indoor state' : 'Show the sunlight state'}
              </SolarButton>
            )}
          </RulePanel>
        </CompareRow>
      </Section>

      <Section $pad="0 var(--gutter) 56px">
        <H2 style={{ fontSize: 34, marginBottom: 24 }}>How this style works</H2>
        <Grid $cols={3} $gap="22px">
          {style.steps.map(([title, body], i) => (
            <Card key={title} $pad="26px" $gap="10px">
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  background: style.tint,
                  color: '#1A1730',
                  fontFamily: "'Space Grotesk', sans-serif",
                  fontWeight: 700,
                  fontSize: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {i + 1}
              </span>
              <H3 $size="19px">{title}</H3>
              <Body>{body}</Body>
            </Card>
          ))}
        </Grid>
      </Section>

      <Section $pad="0 var(--gutter) 56px">
        <H2 style={{ fontSize: 34, marginBottom: 24 }}>What you get</H2>
        <Grid $cols={4} $tablet={2} $mobile={1} $gap="20px">
          {style.includes.map(([title, body]) => (
            <Card key={title} $pad="22px" $radius="18px">
              <span
                aria-hidden="true"
                style={{ display: 'block', width: 34, height: 34, borderRadius: 10, background: style.tint, marginBottom: 12 }}
              />
              <H3 $size="17px">{title}</H3>
              <Body $size="14px">{body}</Body>
            </Card>
          ))}
        </Grid>
      </Section>

      {style.designs.length > 0 ? (
        <Section $pad="0 var(--gutter) 64px">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
            <H2 style={{ fontSize: 32 }}>Designs available in this style</H2>
            <TextLink as={Link} href={routes.shop} $size="16px">
              See all 20 designs →
            </TextLink>
          </div>
          <Grid $cols={4} $tablet={3} $mobile={2} $gap="20px">
            {style.designs.map((d) => (
              <DesignCard key={d.slug}>
                <DesignThumb $bg={d.bg}>
                  <TeeSwap slug={d.slug} name={d.name} width={164} />
                </DesignThumb>
                <div style={{ padding: '16px 18px 20px', display: 'flex', flexDirection: 'column', gap: 5, flexGrow: 1 }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: '#7A739E', letterSpacing: '0.4px' }}>
                    {d.theme.toUpperCase()}
                  </span>
                  <H3 $size="17px">{d.name}</H3>
                  <div style={{ marginTop: 'auto', paddingTop: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: 15 }}>{d.price}</strong>
                    <TextLink as={Link} href={routes.product(d.slug)} $size="14px">
                      View product
                    </TextLink>
                  </div>
                </div>
              </DesignCard>
            ))}
          </Grid>
        </Section>
      ) : (
        <Section $pad="0 var(--gutter) 64px">
          <H2 style={{ fontSize: 32, marginBottom: 10 }}>What people make with it</H2>
          <Body $size="16px" style={{ margin: '0 0 24px', maxWidth: 640 }}>
            This style ships blank, so there is no design catalog to choose from. These are the uses
            customers ask about most.
          </Body>
          <Grid $cols={4} $tablet={2} $mobile={1} $gap="20px">
            {(style.uses ?? []).map((u) => (
              <Card key={u.title} $pad="22px" $radius="18px">
                <H3 $size="17px">{u.title}</H3>
                <Body $size="14px">{u.body}</Body>
              </Card>
            ))}
          </Grid>
        </Section>
      )}

      <FaqLayout>
        <div style={{ flex: '1 1 520px', minWidth: 0 }}>
          <H2 style={{ fontSize: 32, marginBottom: 8 }}>Questions about this style</H2>
          {style.faq.map(([q, a]) => (
            <FaqItem key={q}>
              <H3 $size="17px">{q}</H3>
              <Body style={{ marginTop: 8 }}>{a}</Body>
            </FaqItem>
          ))}
        </div>
        <Aside>
          <H3 as="h2" $size="20px">
            Compare the five styles
          </H3>
          <Body>
            Not sure which one fits? The difference is only ever two things: what is printed on the
            shirt, and which markers come in the box.
          </Body>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {others.map((o) => (
              <OtherLink key={o.slug} href={routes.style(o.slug)}>
                {o.title} <span>{o.price.split(' – ')[0]}</span>
              </OtherLink>
            ))}
          </div>
          <TextLink as={Link} href={routes.compare}>
            See the full comparison table →
          </TextLink>
          <TextLink as={Link} href={routes.support}>
            Ask us which to choose →
          </TextLink>
        </Aside>
      </FaqLayout>

      <PreBand>
        <div style={{ flex: '1 1 440px', minWidth: 0 }}>
          <H2 style={{ fontSize: 30 }}>Pre-order the {style.title}</H2>
          <Body $size="16px" $color="#C9C4E6" style={{ marginTop: 10 }}>
            Reserve your kit now. {preorderNote}
          </Body>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <PrimaryButton
            as={Link}
            href={routes.shop}
            style={{ minHeight: 50, background: style.accent, borderRadius: 13 }}
          >
            Choose a design
          </PrimaryButton>
          <OutlineButton as={Link} href={routes.portal} $onDark style={{ minHeight: 50, borderRadius: 13 }}>
            Create your own
          </OutlineButton>
        </div>
      </PreBand>

      <SiteFooter />
    </>
  );
}
