'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { TeeThumb } from '@/components/art/TeeArt';
import { Card, Note, Pill, SolarButton } from '@/components/ui/primitives';
import { KICKSTARTER_CTA, KICKSTARTER_URL, routes } from '@/data/site';
import type { DesignView } from '@/lib/creators';

/**
 * A creator-design card, shared by the public storefront and the marketplace.
 * The tee is rendered from the design's colours (no uploads). During the
 * Kickstarter pre-launch the shop is price-free, so the card shows no price and
 * the action points to the campaign instead of a checkout.
 */

const Inner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  text-align: center;
`;

const ByLink = styled(Link)`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.violetDeep};
`;

export function CreatorDesignCard({
  design,
  showCreator = false,
  thumbWidth = 170,
}: {
  design: DesignView;
  showCreator?: boolean;
  thumbWidth?: number;
}) {
  return (
    <Card $pad="18px" $gap="10px">
      <Inner>
        <TeeThumb width={thumbWidth} label={`${design.title} design`} c1={design.c1} c2={design.c2} />
        <Pill $bg="#FFF4D6" $color="#8A5A00">{design.badge}</Pill>
        <strong style={{ fontSize: 16 }}>{design.title}</strong>
        <Note>{design.blurb}</Note>
        {showCreator && design.creatorHandle && (
          <ByLink href={routes.creatorStore(design.creatorHandle)}>by @{design.creatorHandle}</ByLink>
        )}
      </Inner>
      <SolarButton
        as="a"
        href={KICKSTARTER_URL}
        target="_blank"
        rel="noopener noreferrer"
        style={{ textDecoration: 'none', justifyContent: 'center' }}
        aria-label={`${KICKSTARTER_CTA} — ${design.title}`}
      >
        {KICKSTARTER_CTA}
      </SolarButton>
    </Card>
  );
}
