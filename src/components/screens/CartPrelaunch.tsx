'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Body, Eyebrow, H1, PrimaryButton, Sheet, TextLink } from '@/components/ui/primitives';
import { KICKSTARTER_CTA, KICKSTARTER_URL, routes } from '@/data/site';

const Hero = styled.section`
  max-width: 720px;
  margin: 0 auto;
  padding: 72px var(--gutter) 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  text-align: center;
  align-items: center;

  h1 {
    font-size: 46px;
    letter-spacing: -1.2px;
  }
  ${mq.mobile} {
    padding: 36px 18px 14px;
    h1 {
      font-size: 32px;
    }
  }
`;

const Ctas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  margin-top: 10px;
`;

const Points = styled.ul`
  list-style: none;
  margin: 24px 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  width: 100%;

  li {
    padding: 18px 16px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.lg};
    background: ${({ theme }) => theme.colors.surface};
    text-align: left;
    font-size: 14px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.ink};
  }
  li strong {
    display: block;
    margin-bottom: 4px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
  }
  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

/* ------------------------------------------------------- mobile chrome */

const MDark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const MHero = styled.section`
  position: relative;
  margin-top: -73px;
  padding: 96px 18px 30px;
  color: ${({ theme }) => theme.colors.white};
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -150px;
    right: -110px;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 196, 37, 0.48) 0%,
      rgba(255, 45, 149, 0.2) 45%,
      transparent 70%
    );
    pointer-events: none;
  }
  &::after {
    content: '';
    position: absolute;
    left: -90px;
    bottom: -150px;
    width: 290px;
    height: 290px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(124, 58, 237, 0.4) 0%, transparent 68%);
    pointer-events: none;
  }
`;

const MHeroInner = styled.div`
  position: relative;
  z-index: 1;
`;

const MEyebrow = styled.span`
  display: block;
  margin-bottom: 8px;
  color: #c4b5fd;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
`;

const MHeroTitle = styled.h1`
  font-size: clamp(30px, 9vw, 40px);
  line-height: 1.03;
  letter-spacing: -1px;
  margin-bottom: 10px;

  span {
    color: ${({ theme }) => theme.colors.solar};
  }
`;

const MHeroSub = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.lavender};
`;

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px 18px 0;
`;

const MKick = styled.a`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 15px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 14px 30px -14px rgba(255, 196, 37, 0.8);
`;

const MTile = styled.div`
  padding: 18px 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 14px;
  line-height: 1.5;

  strong {
    display: block;
    margin-bottom: 4px;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
  }
`;

const POINTS = [
  {
    title: 'Back us on Kickstarter',
    body: 'Our launch campaign unlocks early-bird kits and reward tiers for our first supporters.',
  },
  {
    title: 'Final pricing at launch',
    body: 'Kit prices and bundles are being finalized and go live the moment the campaign opens.',
  },
  {
    title: 'Keep exploring',
    body: 'Browse all 20 designs and the AI Creation Portal while we get ready to launch.',
  },
];

export function CartPrelaunch() {
  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.cart} showCta={false} />

        <Hero>
          <Eyebrow>Launching soon</Eyebrow>
          <H1>We&apos;re launching on Kickstarter</H1>
          <Body $size="17px" style={{ maxWidth: 560 }}>
            MorphTees solar-active color kits are heading to Kickstarter. Back the campaign to claim
            early-bird rewards — checkout opens when we launch.
          </Body>
          <Ctas>
            <PrimaryButton as="a" href={KICKSTARTER_URL} target="_blank" rel="noopener noreferrer">
              {KICKSTARTER_CTA}
            </PrimaryButton>
            <TextLink as={Link} href={routes.shop} $size="16px">
              Browse the designs →
            </TextLink>
          </Ctas>
          <Points>
            {POINTS.map((p) => (
              <li key={p.title}>
                <strong>{p.title}</strong>
                {p.body}
              </li>
            ))}
          </Points>
        </Hero>

        <SiteFooter />
      </DesktopView>

      <MobileView>
        <MDark>
          <MobileTop>
            <MHero>
              <MHeroInner>
                <MEyebrow>Launching soon</MEyebrow>
                <MHeroTitle>
                  We&apos;re launching on <span>Kickstarter.</span>
                </MHeroTitle>
                <MHeroSub>
                  Back the campaign to claim early-bird rewards — checkout opens when we launch.
                </MHeroSub>
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            <MKick href={KICKSTARTER_URL} target="_blank" rel="noopener noreferrer">
              {KICKSTARTER_CTA}
            </MKick>
            {POINTS.map((p) => (
              <MTile key={p.title}>
                <strong>{p.title}</strong>
                {p.body}
              </MTile>
            ))}
            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
