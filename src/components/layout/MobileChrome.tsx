'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import styled from 'styled-components';
import { Logo } from '@/components/brand/Logo';
import { NavOverlay } from '@/components/layout/NavOverlay';
import { footerColumns, preorderNote, routes, tagline } from '@/data/site';

/* --------------------------------------------------------- shared pieces */

/** True once the page has moved, so the bar can condense over the content. */
function useScrolled(after = 8) {
  const [past, setPast] = useState(false);

  useEffect(() => {
    const onScroll = () => setPast(window.scrollY > after);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [after]);

  return past;
}

const IconButton = styled.button<{ $light?: boolean }>`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid ${({ $light, theme }) => ($light ? theme.colors.border : theme.colors.darkBorder)};
  background: ${({ $light }) => ($light ? '#FFFFFF' : 'rgba(255,255,255,0.07)')};
  color: ${({ $light, theme }) => ($light ? theme.colors.ink : theme.colors.white)};
  font-size: 17px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex: 0 0 auto;
`;

const IconLink = styled(Link)<{ $light?: boolean }>`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid ${({ $light, theme }) => ($light ? theme.colors.border : theme.colors.darkBorder)};
  background: ${({ $light }) => ($light ? '#FFFFFF' : 'rgba(255,255,255,0.07)')};
  color: ${({ $light, theme }) => ($light ? theme.colors.ink : theme.colors.white)};
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  flex: 0 0 auto;

  &:hover {
    text-decoration: none;
  }
`;

/** Three lines, so the menu control reads as a menu rather than a glyph. */
function MenuIcon({ color = 'currentColor' }: { color?: string }) {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
      <g stroke={color} strokeWidth="2" strokeLinecap="round">
        <path d="M1 1h18" />
        <path d="M1 7h18" />
        <path d="M1 13h12" />
      </g>
    </svg>
  );
}

function CartIcon({ color = 'currentColor' }: { color?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" fill="none">
      <path
        d="M2 2h2l2.2 9.2h8.1L17 5H6"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="7.5" cy="15" r="1.4" fill={color} />
      <circle cx="13.5" cy="15" r="1.4" fill={color} />
    </svg>
  );
}

const CartCount = styled.span<{ $light?: boolean }>`
  position: absolute;
  top: -5px;
  right: -5px;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 11px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const CartWrap = styled.div`
  position: relative;
  flex: 0 0 auto;
`;

function CartControl({ light, count = 0 }: { light?: boolean; count?: number }) {
  return (
    <CartWrap>
      <IconLink href={routes.cart} $light={light} aria-label={`Open cart, ${count} items`}>
        <CartIcon color={light ? '#1A1730' : '#FFFFFF'} />
      </IconLink>
      {count > 0 && <CartCount aria-hidden="true">{count}</CartCount>}
    </CartWrap>
  );
}

/**
 * The menu button on its own, for the pages that keep their own tinted bar.
 * `style` lets those pages match the button to their own palette.
 */
export function MobileMenuControl({
  active,
  light,
  style,
}: {
  active?: string;
  light?: boolean;
  style?: React.CSSProperties;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <IconButton
        type="button"
        $light={light}
        style={style}
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <MenuIcon />
      </IconButton>
      <NavOverlay open={open} onClose={() => setOpen(false)} variant="mobile" active={active} />
    </>
  );
}

/* ------------------------------------------------------------- dark head */

const DarkTop = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
`;

/**
 * The bar sits outside the dark hero block so it can stay stuck to the top of
 * the whole board, not just to the hero: it condenses into a translucent strip
 * once the white sheet starts sliding under it.
 */
const Bar = styled.header<{ $past: boolean }>`
  position: sticky;
  top: 0;
  z-index: 70;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: ${({ $past }) => ($past ? '8px 18px' : '14px 18px')};
  /* clear at the top so the hero's light runs behind it; solid once scrolled */
  background: ${({ $past }) => ($past ? 'rgba(11,10,31,0.86)' : 'transparent')};
  border-bottom: 1px solid ${({ $past }) => ($past ? 'rgba(255,255,255,0.10)' : 'transparent')};
  backdrop-filter: ${({ $past }) => ($past ? 'blur(14px)' : 'none')};
  -webkit-backdrop-filter: ${({ $past }) => ($past ? 'blur(14px)' : 'none')};
  color: ${({ theme }) => theme.colors.white};
  transition: padding 0.2s ease, background 0.2s ease, border-color 0.2s ease;
`;

const BarBrand = styled(Link)`
  display: flex;
  align-items: center;
  min-width: 0;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

/** The dark top of every mobile board, with a sticky bar and the menu overlay. */
export function MobileTop({ children }: { children?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const past = useScrolled();

  return (
    <>
      <Bar $past={past}>
        <IconButton
          type="button"
          aria-label="Open menu"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <MenuIcon />
        </IconButton>
        <BarBrand href={routes.home} aria-label="MorphTees home">
          <Logo crop="wordmark" height={past ? 22 : 26} priority alt="" />
        </BarBrand>
        <CartControl />
      </Bar>

      <NavOverlay open={open} onClose={() => setOpen(false)} variant="mobile" active={routes.home} />

      <DarkTop>{children}</DarkTop>
    </>
  );
}

/* ---------------------------------------------------------- mobile foot */

/**
 * The mobile footer. It used to be a wordmark, a sentence and five bare links
 * in a row — the end of the page with nowhere to go. It now carries the same
 * invitation and the same grouped map as the desktop footer, at phone size.
 */

const Foot = styled.footer<{ $dark: boolean }>`
  margin-top: 8px;
  padding: 0 0 30px;
  color: ${({ $dark, theme }) => ($dark ? theme.colors.lavenderDim : theme.colors.muted)};
  font-size: 13px;
  line-height: 1.7;
`;

const FootInvite = styled.div`
  position: relative;
  overflow: hidden;
  padding: 24px 20px;
  border-radius: ${({ theme }) => theme.radii.xxl};
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};

  &::before {
    content: '';
    position: absolute;
    top: -150px;
    right: -70px;
    width: 260px;
    height: 260px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(255, 196, 37, 0.34), transparent 68%);
    pointer-events: none;
  }

  h2 {
    position: relative;
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 23px;
    line-height: 1.1;
    letter-spacing: -0.4px;
  }

  p {
    position: relative;
    margin: 8px 0 0;
    font-size: 14px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const FootCtas = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 18px;

  a {
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: ${({ theme }) => theme.radii.pill};
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
  }

  a:first-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
  }

  a:last-child {
    border: 1px solid #4a4478;
    color: ${({ theme }) => theme.colors.white};
  }
`;

const FootBrand = styled.div`
  margin: 26px 0 10px;
`;

const FootGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 16px;
  margin-top: 24px;
`;

const FootCol = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
`;

const FootColTitle = styled.strong<{ $dark: boolean }>`
  margin-bottom: 4px;
  color: ${({ $dark, theme }) => ($dark ? theme.colors.white : theme.colors.ink)};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
`;

const FootLink = styled(Link)<{ $dark: boolean }>`
  display: inline-flex;
  align-items: center;
  /* a finger, not a cursor: the footer keeps the 44px rule the rest of the
     mobile boards follow */
  min-height: 44px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;

  /* doubled, so a page-level link colour cannot recolour the footer */
  && {
    color: ${({ $dark, theme }) => ($dark ? theme.colors.lavender : theme.colors.ink)};
  }
`;

const FootRule = styled.div<{ $dark: boolean }>`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 24px;
  padding-top: 18px;
  border-top: 1px solid ${({ $dark, theme }) => ($dark ? theme.colors.darkBorder : theme.colors.border)};

  p {
    margin: 0;
    flex: 1 1 100%;
    font-size: 12.5px;
    line-height: 1.65;
  }
`;

const FootTop = styled.button<{ $dark: boolean }>`
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $dark, theme }) => ($dark ? theme.colors.darkBorder : theme.colors.border)};
  background: ${({ $dark }) => ($dark ? 'rgba(255,255,255,0.05)' : '#FFFFFF')};
  color: ${({ $dark, theme }) => ($dark ? theme.colors.white : theme.colors.ink)};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
`;

/** The pre-order path, the same extra column the desktop footer carries. */
const preorderColumn = {
  title: 'Pre-order',
  links: [
    { label: 'Cart & checkout', href: routes.cart },
    { label: 'Compare the styles', href: routes.compare },
    { label: 'Sizing and care', href: routes.support },
  ],
};

export function MobileFooter({
  /** 'dark' on the navy boards, where a white footer would cut a hole. */
  tone = 'light',
}: {
  tone?: 'light' | 'dark';
} = {}) {
  const dark = tone === 'dark';

  return (
    <Foot $dark={dark}>
      <FootInvite>
        <h2>Ready to color one?</h2>
        <p>Twenty designs are ready now, or describe your own and we will draw it for you.</p>
        <FootCtas>
          <Link href={routes.shop}>Shop 20 designs</Link>
          <Link href={routes.portal}>Create with AI</Link>
        </FootCtas>
      </FootInvite>

      <FootBrand>
        <Logo crop="wordmark" height={24} on={dark ? 'dark' : 'light'} alt="" />
      </FootBrand>
      <p style={{ margin: 0 }}>{tagline}</p>

      <FootGrid>
        {[...footerColumns, preorderColumn].map((col) => (
          <FootCol key={col.title}>
            <FootColTitle $dark={dark}>{col.title}</FootColTitle>
            {col.links.map((l) => (
              <FootLink key={l.label} $dark={dark} href={l.href}>
                {l.label}
              </FootLink>
            ))}
          </FootCol>
        ))}
      </FootGrid>

      <FootRule $dark={dark}>
        <p>
          © Creative Design Networks · MorphTees. Prices shown are proposed retail. {preorderNote}
        </p>
        <FootTop
          type="button"
          $dark={dark}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <span aria-hidden="true">↑</span> Back to top
        </FootTop>
      </FootRule>
    </Foot>
  );
}

/* ------------------------------------------------- inner-page dark head */

const SubBar = styled.header<{ $fg?: string }>`
  position: relative;
  z-index: 60;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 18px;
  color: ${({ $fg, theme }) => $fg ?? theme.colors.white};
`;

const SubTitle = styled.span`
  flex: 1 1 auto;
  min-width: 0;
  text-align: center;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 17px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const SubRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 0 0 auto;
`;

/**
 * The back/title/menu/cart bar used by every inner mobile board. `tone` follows
 * the board behind it: 'dark' on the navy boards, 'light' when the stage is
 * pale. Inner pages carry the menu too — a back arrow alone is a dead end.
 */
export function MobileSubHeader({
  title,
  backHref,
  backLabel = 'Back',
  tone = 'dark',
  right,
  active,
}: {
  title?: string;
  backHref: string;
  backLabel?: string;
  tone?: 'dark' | 'light';
  right?: React.ReactNode;
  /** Which menu row to mark as the page you are on. */
  active?: string;
}) {
  const [open, setOpen] = useState(false);
  const light = tone === 'light';

  return (
    <>
      <SubBar $fg={light ? '#1A1730' : undefined}>
        <IconLink href={backHref} $light={light} aria-label={backLabel}>
          ←
        </IconLink>
        {title ? <SubTitle>{title}</SubTitle> : <span style={{ flex: '1 1 auto' }} />}
        <SubRight>
          <IconButton
            type="button"
            $light={light}
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <MenuIcon />
          </IconButton>
          {right ?? <CartControl light={light} />}
        </SubRight>
      </SubBar>

      <NavOverlay open={open} onClose={() => setOpen(false)} variant="mobile" active={active} />
    </>
  );
}
