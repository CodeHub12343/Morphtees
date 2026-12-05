'use client';

import Link from 'next/link';
import { useEffect, useRef } from 'react';
import styled, { keyframes } from 'styled-components';
import { dur, drop, ease } from '@/styles/motion';
import { Logo } from '@/components/brand/Logo';
import { navGroups, routes, tagline } from '@/data/site';
import { mq, theme } from '@/styles/theme';
import { useCartCount } from '@/lib/client/cart-store';

/** Anything wider than a phone: the menu goes to columns. */
const wide = `@media (min-width: ${parseInt(theme.bp.mobile, 10) + 1}px)`;

/**
 * One menu for every width. The old mobile menu pushed the page down with a
 * stack of identical pills; this is a real dialog — it covers the page, groups
 * the destinations, says what each one is, and closes on Escape, on the
 * backdrop, or on the button that opened it.
 */

const fadeIn = keyframes`from { opacity: 0 } to { opacity: 1 }`;
const riseIn = keyframes`
  from { opacity: 0; transform: translateY(-14px) }
  to   { opacity: 1; transform: translateY(0) }
`;

const Scrim = styled.div`
  position: fixed;
  inset: 0;
  z-index: 90;
  background: rgba(6, 5, 20, 0.74);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  animation: ${fadeIn} 0.18s ease both;
  overflow-y: auto;
  overscroll-behavior: contain;
`;

const Panel = styled.div`
  position: relative;
  min-height: 100%;
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 14px 18px 32px;
  color: ${({ theme }) => theme.colors.white};
  animation: ${riseIn} 240ms ${ease.out} both;

  ${wide} {
    padding: 18px 28px 48px;
    max-width: 1100px;
    margin: 0 auto;
  }
`;

const PanelTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const Close = styled.button`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: rgba(255, 255, 255, 0.06);
  color: ${({ theme }) => theme.colors.white};
  font-size: 20px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
`;

const Groups = styled.nav`
  display: grid;
  gap: 24px;

  ${wide} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 26px 24px;
  }

  ${mq.desktopUp} {
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 32px;
  }
`;

/**
 * The rows arrive in sequence rather than all at once — the menu reads as a
 * list being laid out, which also gives the eye somewhere to start.
 */
const Group = styled.div`
  display: grid;
  gap: 8px;

  > * {
    animation: ${drop} 360ms ${ease.out} both;
  }
  > *:nth-child(1) { animation-delay: 40ms; }
  > *:nth-child(2) { animation-delay: 85ms; }
  > *:nth-child(3) { animation-delay: 130ms; }
  > *:nth-child(4) { animation-delay: 175ms; }
`;

const GroupName = styled.h2`
  margin: 0 0 2px;
  font-family: ${({ theme }) => theme.fonts.body};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

const Row = styled(Link)<{ $active?: boolean }>`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: 52px;
  padding: 10px 14px;
  border-radius: 12px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 17px;
  font-weight: 600;
  line-height: 1.2;
  color: ${({ $active, theme }) => ($active ? theme.colors.solar : theme.colors.white)};
  background: ${({ $active }) => ($active ? 'rgba(255,196,37,0.10)' : 'transparent')};
  text-decoration: none;
  transition: background ${dur.quick} ${ease.out}, color ${dur.quick} ${ease.out};

  /* a thin chevron, so the row reads as a destination without a boxed card */
  &::after {
    content: '';
    width: 7px;
    height: 7px;
    flex: 0 0 auto;
    border-top: 2px solid currentColor;
    border-right: 2px solid currentColor;
    transform: rotate(45deg);
    opacity: ${({ $active }) => ($active ? 1 : 0.4)};
    transition: transform ${dur.quick} ${ease.out}, opacity ${dur.quick} ${ease.out};
  }

  @media (hover: hover) {
    &:hover {
      background: rgba(255, 255, 255, 0.06);
    }
    &:hover::after {
      transform: translateX(3px) rotate(45deg);
      opacity: 0.9;
    }
  }

  &:hover,
  &:focus-visible {
    text-decoration: none;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 2px;

  a {
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: 1 1 100%;
    padding: 0 22px;
    border-radius: ${({ theme }) => theme.radii.pill};
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
  }

  a:first-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
    box-shadow: 0 10px 28px rgba(255, 196, 37, 0.26);
  }

  a:last-child {
    border: 1px solid ${({ theme }) => theme.colors.darkBorder};
    color: ${({ theme }) => theme.colors.white};
  }

  ${wide} {
    a {
      flex: 0 0 auto;
      min-width: 200px;
    }
  }
`;

const Tag = styled.p`
  margin: 0;
  max-width: 44ch;
  font-size: 13px;
  line-height: 1.7;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

export function NavOverlay({
  open,
  onClose,
  active,
  /** Mobile and desktop keep separate section trees, so anchors differ. */
  variant = 'desktop',
}: {
  open: boolean;
  onClose: () => void;
  active?: string;
  variant?: 'mobile' | 'desktop';
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  const count = useCartCount();

  useEffect(() => {
    if (!open) return;

    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);

    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <Scrim
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <Panel role="dialog" aria-modal="true" aria-label="Site menu">
        <PanelTop>
          <Link href={routes.home} onClick={onClose} aria-label="MorphTees home">
            <Logo crop="wordmark" height={28} alt="" />
          </Link>
          <Close ref={closeRef} type="button" aria-label="Close menu" onClick={onClose}>
            ×
          </Close>
        </PanelTop>

        <Groups aria-label="Primary">
          {navGroups.map((group) => (
            <Group key={group.title}>
              <GroupName>{group.title}</GroupName>
              {group.items.map((item) => {
                const href = variant === 'mobile' ? item.mobileHref ?? item.href : item.href;
                return (
                  <Row key={item.label} href={href} onClick={onClose} $active={item.href === active}>
                    {item.label}
                  </Row>
                );
              })}
            </Group>
          ))}
        </Groups>

        <Actions>
          <Link href={routes.shop} onClick={onClose}>
            Shop 20 designs
          </Link>
          <Link href={routes.cart} onClick={onClose}>
            Cart · {count}
          </Link>
        </Actions>

        <Tag>{tagline}</Tag>
      </Panel>
    </Scrim>
  );
}
