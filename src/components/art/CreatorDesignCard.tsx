'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { TeeThumb } from '@/components/art/TeeArt';
import { Card, Note, Pill, PrimaryButton } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { startCreatorDesignCheckout } from '@/lib/client/checkout';
import type { DesignView } from '@/lib/creators';

/**
 * A buyable creator-design card, shared by the public storefront and the
 * marketplace. The tee is rendered from the design's colours (no uploads); Buy
 * starts a server-priced Stripe checkout for that one design.
 */

const Inner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  text-align: center;
`;

const Price = styled.strong`
  font-size: 16px;
  font-family: ${({ theme }) => theme.fonts.heading};
`;

const ByLink = styled(Link)`
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.violetDeep};
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function buy() {
    setError(null);
    setBusy(true);
    const result = await startCreatorDesignCheckout(design.reference);
    if (!result.ok) {
      setBusy(false);
      setError(result.error);
    }
  }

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
        <Price>{design.price}</Price>
      </Inner>
      <PrimaryButton
        type="button"
        onClick={buy}
        disabled={busy}
        aria-label={`Buy ${design.title} for ${design.price}`}
      >
        {busy ? 'Starting…' : 'Buy'}
      </PrimaryButton>
      {error && <ErrorNote>{error}</ErrorNote>}
    </Card>
  );
}
