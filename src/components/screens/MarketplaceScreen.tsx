'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { CreatorDesignCard } from '@/components/art/CreatorDesignCard';
import { Body, Eyebrow, Grid, H1, Note, Sheet } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import type { DesignView } from '@/lib/creators';

const Hero = styled.section`
  padding: 56px var(--gutter) 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;

  h1 {
    font-size: 44px;
    letter-spacing: -1.2px;
  }
  ${mq.mobile} {
    padding: 36px 18px 14px;
    h1 {
      font-size: 32px;
    }
  }
`;

const Wrap = styled.div`
  padding: 16px var(--gutter) 64px;
  ${mq.mobile} {
    padding: 12px 18px 48px;
  }
`;

const Empty = styled.div`
  padding: 48px 20px;
  border: 1px dashed ${({ theme }) => theme.colors.borderStrong};
  border-radius: ${({ theme }) => theme.radii.lg};
  text-align: center;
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

  a {
    color: #c4b5fd;
    font-weight: 600;
  }
`;

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px 18px 0;
`;

export function MarketplaceScreen({ designs }: { designs: DesignView[] }) {
  const empty = designs.length === 0;

  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.marketplace} />

        <Hero>
          <Eyebrow>Creator marketplace</Eyebrow>
          <H1>Designs by independent creators</H1>
          <Body $size="16px" style={{ maxWidth: 640, marginTop: 4 }}>
            Original solar-active designs from MorphTees creators. Every purchase supports the artist
            who made it. Want to sell your own? <Link href={routes.partners}>Join the Creator Program →</Link>
          </Body>
        </Hero>

        <Wrap>
          {empty ? (
            <Empty>
              <Body $size="16px">No creator designs published yet.</Body>
              <Note style={{ marginTop: 6 }}>
                Be the first — <Link href={routes.creator}>open your creator hub</Link>.
              </Note>
            </Empty>
          ) : (
            <Grid $cols={4} $tablet={3} $mobile={2} $gap="20px">
              {designs.map((d) => (
                <CreatorDesignCard key={d.reference} design={d} showCreator />
              ))}
            </Grid>
          )}
        </Wrap>

        <SiteFooter />
      </DesktopView>

      <MobileView>
        <MDark>
          <MobileTop>
            <MHero>
              <MHeroInner>
                <MEyebrow>Creator marketplace</MEyebrow>
                <MHeroTitle>
                  Designs by <span>independent creators.</span>
                </MHeroTitle>
                <MHeroSub>
                  Original solar-active designs from MorphTees creators — every purchase supports the
                  artist who made it. <Link href={routes.partners}>Join the Creator Program →</Link>
                </MHeroSub>
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            {empty ? (
              <Empty>
                <Body $size="16px">No creator designs published yet.</Body>
                <Note style={{ marginTop: 6 }}>
                  Be the first — <Link href={routes.creator}>open your creator hub</Link>.
                </Note>
              </Empty>
            ) : (
              <Grid $cols={2} $tablet={2} $mobile={2} $gap="12px">
                {designs.map((d) => (
                  <CreatorDesignCard key={d.reference} design={d} showCreator />
                ))}
              </Grid>
            )}
            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
