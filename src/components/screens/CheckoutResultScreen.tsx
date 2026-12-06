'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import styled from 'styled-components';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Body, H1, Note, OutlineButton, PrimaryButton } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { clearCart } from '@/lib/client/cart-store';

const Wrap = styled.main`
  max-width: 620px;
  margin: 0 auto;
  padding: 64px var(--gutter) 96px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  text-align: center;
  align-items: center;
`;

const Mark = styled.div<{ $bg: string; $color: string }>`
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 34px;
`;

const RefBox = styled.p`
  margin: 0;
  padding: 12px 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 16px;
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  justify-content: center;
  margin-top: 8px;
`;

export function CheckoutResultScreen({ variant }: { variant: 'success' | 'cancelled' }) {
  const params = useSearchParams();
  const type = params.get('type'); // 'preorder' | 'plan' | 'partnership'
  const reference = params.get('ref');
  const success = variant === 'success';

  // A paid pre-order empties the cart; a cancelled checkout leaves it intact.
  useEffect(() => {
    if (success && type === 'preorder') clearCart();
  }, [success, type]);

  const isPreorder = type === 'preorder';
  const isPartnership = type === 'partnership';
  const isCreatorDesign = type === 'creator-design';

  return (
    <>
      <SiteHeader showCta={false} />
      <Wrap>
        {success ? (
          <>
            <Mark $bg="#E4FBF0" $color="#1F7A5A" aria-hidden="true">
              ✓
            </Mark>
            <H1 style={{ fontSize: 34 }}>Payment received</H1>
            <Body $size="16px" $color="#5C5775">
              {isPreorder
                ? 'Thanks — your pre-order is paid. We email a receipt and confirm sizes, shipping and final timing before your kit ships.'
                : isPartnership
                  ? 'Thanks — your Brand Partnership setup is paid. We email your receipt and a welcome with the onboarding steps for your package.'
                  : isCreatorDesign
                    ? 'Thanks — your order is paid and the creator earns their commission on this sale. We email your receipt and confirm sizes and shipping before it ships.'
                    : 'Thanks — your design-service plan is paid. We email your receipt and the next steps for your designs.'}
            </Body>
            {reference && <RefBox>Reference {reference}</RefBox>}
            <Note>
              A confirmation can take a moment to appear while the payment settles. You can safely
              leave this page.
            </Note>
            <Actions>
              <PrimaryButton as={Link} href={routes.account} style={{ textDecoration: 'none' }}>
                View your account
              </PrimaryButton>
              <OutlineButton as={Link} href={routes.shop} style={{ textDecoration: 'none', minHeight: 48 }}>
                Keep shopping
              </OutlineButton>
            </Actions>
          </>
        ) : (
          <>
            <Mark $bg="#FFF1D6" $color="#8A5A00" aria-hidden="true">
              ↩
            </Mark>
            <H1 style={{ fontSize: 34 }}>Checkout cancelled</H1>
            <Body $size="16px" $color="#5C5775">
              No payment was taken{isPreorder ? ', and your cart is still here' : ''}. You can pick up
              where you left off whenever you are ready.
            </Body>
            <Actions>
              <PrimaryButton
                as={Link}
                href={isPreorder ? routes.cart : isPartnership ? routes.partners : routes.portal}
                style={{ textDecoration: 'none' }}
              >
                {isPreorder ? 'Back to cart' : isPartnership ? 'Back to partnerships' : 'Back to the portal'}
              </PrimaryButton>
              <OutlineButton as={Link} href={routes.shop} style={{ textDecoration: 'none', minHeight: 48 }}>
                Keep shopping
              </OutlineButton>
            </Actions>
          </>
        )}
      </Wrap>
      <SiteFooter />
    </>
  );
}
