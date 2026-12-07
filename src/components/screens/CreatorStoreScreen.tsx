'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { CreatorDesignCard } from '@/components/art/CreatorDesignCard';
import { Body, Eyebrow, Grid, H1, Note } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import type { Storefront } from '@/lib/creators';

const Hero = styled.section`
  padding: 56px var(--gutter) 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  h1 {
    font-size: 44px;
    letter-spacing: -1.2px;
  }
  ${mq.mobile} {
    padding: 36px 18px 18px;
    h1 {
      font-size: 32px;
    }
  }
`;

const Links = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 6px;

  a {
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.violetDeep};
  }
`;

const Wrap = styled.div`
  padding: 16px var(--gutter) 64px;
  ${mq.mobile} {
    padding: 12px 18px 48px;
  }
`;

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
`;

const BadgeChip = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 11px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: #fff7e0;
  color: #8a5a00;
  font-size: 13px;
  font-weight: 600;
`;

export function CreatorStoreScreen({ storefront }: { storefront: Storefront }) {
  const { profile, designs, badges } = storefront;
  const links = Object.entries(profile.links).filter(([, v]) => v);

  return (
    <>
      <SiteHeader showCta={false} />

      <Hero>
        <Eyebrow>MorphTees creator</Eyebrow>
        <H1>{profile.displayName}</H1>
        <Note>@{profile.handle}</Note>
        {profile.bio && (
          <Body $size="16px" style={{ maxWidth: 640, marginTop: 4 }}>
            {profile.bio}
          </Body>
        )}
        {links.length > 0 && (
          <Links>
            {links.map(([k, v]) => (
              <a key={k} href={k === 'website' ? v : `https://${k === 'x' ? 'x.com' : k + '.com'}/${v.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer nofollow">
                {k === 'x' ? 'X' : k[0].toUpperCase() + k.slice(1)} ↗
              </a>
            ))}
          </Links>
        )}
        {badges.length > 0 && (
          <BadgeRow>
            {badges.map((b) => (
              <BadgeChip key={b.id} title={b.description}>
                <span aria-hidden>{b.icon}</span> {b.label}
              </BadgeChip>
            ))}
          </BadgeRow>
        )}
      </Hero>

      <Wrap>
        {designs.length === 0 ? (
          <Note>No published designs yet — check back soon.</Note>
        ) : (
          <Grid $cols={4} $tablet={3} $mobile={2} $gap="20px">
            {designs.map((d) => (
              <CreatorDesignCard key={d.reference} design={d} />
            ))}
          </Grid>
        )}
        <Note style={{ marginTop: 28 }}>
          Designs by independent creators on the <Link href={routes.partners}>MorphTees Creator Program</Link>.
          Prices are proposed; solar-active colouring is printed around the line art, never inside it.
        </Note>
      </Wrap>

      <SiteFooter />
    </>
  );
}
