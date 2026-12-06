'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { CreatorDesignCard } from '@/components/art/CreatorDesignCard';
import { Body, Eyebrow, Grid, H1, Note } from '@/components/ui/primitives';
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

export function MarketplaceScreen({ designs }: { designs: DesignView[] }) {
  return (
    <>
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
        {designs.length === 0 ? (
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
    </>
  );
}
