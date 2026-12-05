'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { Logo } from '@/components/brand/Logo';
import { NavOverlay } from '@/components/layout/NavOverlay';
import { primaryNav, routes, tabletNav } from '@/data/site';
import { useCartCount } from '@/lib/client/cart-store';

/**
 * Six full-length links, the button and the cart stop fitting on one line well
 * before the tablet breakpoint, so the bar goes compact at its own width
 * rather than at the layout's.
 */
const compact = '@media (max-width: 1140px)';

/**
 * The desktop and tablet bar. It stays with you down the page and condenses
 * into a translucent strip once you scroll, the current section is marked
 * under its link rather than only coloured, and the menu button that used to
 * do nothing at tablet width now opens the real menu.
 */

const Bar = styled.header<{ $past: boolean }>`
  position: sticky;
  top: 0;
  z-index: 70;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px;
  padding: ${({ $past }) => ($past ? '10px var(--gutter)' : '18px var(--gutter)')};
  background: ${({ $past, theme }) => ($past ? 'rgba(11,10,31,0.86)' : theme.colors.navy)};
  border-bottom: 1px solid ${({ $past }) => ($past ? 'rgba(255,255,255,0.10)' : 'transparent')};
  backdrop-filter: ${({ $past }) => ($past ? 'blur(14px)' : 'none')};
  -webkit-backdrop-filter: ${({ $past }) => ($past ? 'blur(14px)' : 'none')};
  color: ${({ theme }) => theme.colors.white};
  transition: padding 0.2s ease, background 0.2s ease, border-color 0.2s ease;

  ${mq.tablet} {
    gap: 14px;
    padding: ${({ $past }) => ($past ? '10px 28px' : '16px 28px')};
  }
`;

const Brand = styled(Link)`
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 0 0 auto;
  color: ${({ theme }) => theme.colors.white};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const Nav = styled.nav<{ $tabletOnly?: boolean }>`
  display: flex;
  align-items: center;
  gap: 4px;
  flex-wrap: wrap;
  font-size: 15px;
  font-weight: 500;
  flex: 1 1 auto;

  ${({ $tabletOnly }) =>
    $tabletOnly
      ? `display:none; ${compact} { display:flex; gap:2px; }`
      : `${compact} { display:none; }`}
`;

const NavLink = styled(Link)<{ $active?: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  padding: 0 10px;
  border-radius: 10px;
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.onDark)};
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.16s ease, color 0.16s ease;

  /* the current page is underlined as well as coloured, so it does not rely
     on colour alone */
  &::after {
    content: '';
    position: absolute;
    left: 10px;
    right: 10px;
    bottom: 4px;
    height: 2px;
    border-radius: 2px;
    background: ${({ theme }) => theme.colors.solar};
    transform: scaleX(${({ $active }) => ($active ? 1 : 0)});
    transform-origin: left;
    transition: transform 0.18s ease;
  }

  &:hover,
  &:focus-visible {
    background: rgba(255, 255, 255, 0.08);
    text-decoration: none;
  }

  &:hover::after {
    transform: scaleX(1);
  }
`;

const Cta = styled(Link)`
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  padding: 0 22px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-weight: 600;
  font-size: 15px;
  text-decoration: none;
  box-shadow: 0 8px 22px rgba(255, 196, 37, 0.22);

  &:hover {
    text-decoration: none;
    filter: brightness(1.05);
  }

  ${compact} {
    display: none;
  }
`;

const CartButton = styled(Link)`
  position: relative;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
  padding: 0 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: rgba(255, 255, 255, 0.05);
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: none;
    background: rgba(255, 255, 255, 0.1);
  }
`;

const MenuButton = styled.button`
  display: none;
  ${compact} {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 44px;
    padding: 0 16px;
    border-radius: ${({ theme }) => theme.radii.pill};
    border: 1px solid ${({ theme }) => theme.colors.darkBorder};
    background: rgba(255, 255, 255, 0.05);
    color: ${({ theme }) => theme.colors.white};
    font-size: 15px;
    font-weight: 600;
    cursor: pointer;
  }
`;


function MenuIcon() {
  return (
    <svg width="18" height="12" viewBox="0 0 18 12" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M1 1h16" />
        <path d="M1 6h16" />
        <path d="M1 11h11" />
      </g>
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none">
      <path
        d="M2 2h2l2.2 9.2h8.1L17 5H6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="15" r="1.4" fill="currentColor" />
      <circle cx="13.5" cy="15" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function SiteHeader({
  active,
  showCta = true,
  onMenu,
}: {
  active?: string;
  showCta?: boolean;
  /** Optional override; by default the button opens this header's own menu. */
  onMenu?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);
  const count = useCartCount();

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <Bar $past={past}>
        <Brand href={routes.home} aria-label="MorphTees home">
          <Logo crop="wordmark" height={past ? 30 : 36} priority alt="" />
        </Brand>

        <Nav aria-label="Primary">
          {primaryNav.map((item) => (
            <NavLink key={item.label} href={item.href} $active={item.href === active}>
              {item.label}
            </NavLink>
          ))}
        </Nav>

        <Nav aria-label="Primary" $tabletOnly>
          {tabletNav.map((item) => (
            <NavLink key={item.label} href={item.href} $active={item.href === active}>
              {item.label}
            </NavLink>
          ))}
        </Nav>

        <MenuButton
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={onMenu ?? (() => setOpen(true))}
        >
          <MenuIcon />
          Menu
        </MenuButton>

        {showCta && <Cta href={routes.shop}>Shop the Collection</Cta>}

        <CartButton href={routes.cart} aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}>
          <CartIcon />
          {count}
        </CartButton>
      </Bar>

      <NavOverlay open={open} onClose={() => setOpen(false)} active={active} />
    </>
  );
}
