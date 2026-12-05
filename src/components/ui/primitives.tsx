'use client';

import styled, { css, keyframes } from 'styled-components';
import { mq } from '@/styles/theme';
import { dur, ease, liftable, pressable } from '@/styles/motion';

const barUp = keyframes`
  from { opacity: 0; transform: translate3d(0, 100%, 0); }
  to   { opacity: 1; transform: none; }
`;

/** MotionRoot reveals anything carrying this, so a board's blocks opt in once. */
const reveals = { 'data-reveal': '' } as Record<string, string>;

/* ---------------------------------------------------------------- layout */

export const Page = styled.div`
  max-width: 100%;
  margin: 0 auto;
  background: ${({ theme }) => theme.colors.white};
`;

/** Desktop artboards pad sections by 48px; tablet 28px; mobile 18px. */
export const Section = styled.section.attrs(reveals)<{
  $pad?: string;
  $bg?: string;
  $dark?: boolean;
}>`
  padding: ${({ $pad }) => $pad ?? '80px var(--gutter)'};
  background: ${({ $bg }) => $bg ?? 'transparent'};
  ${({ $dark, theme }) =>
    $dark &&
    css`
      color: ${theme.colors.white};
    `}

  ${mq.tablet} {
    padding-left: 28px;
    padding-right: 28px;
  }
  ${mq.mobile} {
    padding: 44px 18px;
  }
`;

export const Band = styled.div.attrs(reveals)<{ $bg?: string; $radius?: string }>`
  margin: 24px var(--gutter);
  border-radius: ${({ $radius, theme }) => $radius ?? theme.radii.xxl};
  background: ${({ $bg, theme }) => $bg ?? theme.colors.violetPanel};
  color: ${({ theme }) => theme.colors.white};
  padding: 56px 48px;

  ${mq.tablet} {
    margin: 16px 28px;
    padding: 40px 28px;
  }
  ${mq.mobile} {
    margin: 8px 18px;
    padding: 30px 20px;
    border-radius: ${({ theme }) => theme.radii.xl};
  }
`;

export const Row = styled.div<{ $gap?: string; $align?: string; $justify?: string; $wrap?: string }>`
  display: flex;
  flex-wrap: ${({ $wrap }) => $wrap ?? 'wrap'};
  gap: ${({ $gap }) => $gap ?? '16px'};
  align-items: ${({ $align }) => $align ?? 'center'};
  justify-content: ${({ $justify }) => $justify ?? 'flex-start'};
  min-width: 0;
`;

export const Col = styled.div<{ $gap?: string; $basis?: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap ?? '12px'};
  min-width: 0;
  ${({ $basis }) =>
    $basis &&
    css`
      flex: 1 1 ${$basis};
    `}
`;

export const Grid = styled.div<{ $cols?: number; $gap?: string; $tablet?: number; $mobile?: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $cols }) => $cols ?? 3}, minmax(0, 1fr));
  gap: ${({ $gap }) => $gap ?? '22px'};

  ${mq.tablet} {
    grid-template-columns: repeat(${({ $tablet, $cols }) => $tablet ?? Math.min($cols ?? 3, 3)}, minmax(0, 1fr));
  }
  ${mq.mobile} {
    grid-template-columns: repeat(${({ $mobile }) => $mobile ?? 1}, minmax(0, 1fr));
  }
`;

/* ----------------------------------------------------------- typography */

export const H1 = styled.h1`
  font-size: 60px;
  line-height: 1.03;
  letter-spacing: -1.6px;

  ${mq.tablet} {
    font-size: 44px;
    letter-spacing: -1.1px;
  }
  ${mq.mobile} {
    font-size: 34px;
    letter-spacing: -0.9px;
  }
`;

export const H2 = styled.h2`
  font-size: 38px;
  letter-spacing: -0.8px;

  ${mq.tablet} {
    font-size: 30px;
  }
  ${mq.mobile} {
    font-size: 25px;
    letter-spacing: -0.6px;
  }
`;

export const H3 = styled.h3<{ $size?: string }>`
  font-size: ${({ $size }) => $size ?? '20px'};
`;

export const Lede = styled.p<{ $max?: string; $color?: string; $size?: string }>`
  margin: 12px 0 36px;
  font-size: ${({ $size }) => $size ?? '17px'};
  line-height: 1.6;
  color: ${({ $color, theme }) => $color ?? theme.colors.muted};
  max-width: ${({ $max }) => $max ?? '640px'};

  ${mq.mobile} {
    font-size: 15px;
    margin-bottom: 24px;
  }
`;

export const Body = styled.p<{ $size?: string; $color?: string }>`
  font-size: ${({ $size }) => $size ?? '15px'};
  line-height: 1.6;
  color: ${({ $color, theme }) => $color ?? theme.colors.muted};
`;

export const Eyebrow = styled.span<{ $color?: string }>`
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.4px;
  color: ${({ $color, theme }) => $color ?? theme.colors.dim};
`;

export const VisuallyHidden = styled.span`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
`;

/* --------------------------------------------------------------- chrome */

export const Pill = styled.span<{ $bg?: string; $color?: string }>`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  padding: 7px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bg, theme }) => $bg ?? theme.colors.tintViolet};
  color: ${({ $color, theme }) => $color ?? theme.colors.ink};
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.4px;
`;

export const Tag = styled(Pill)`
  padding: 6px 12px;
  font-size: 12px;
  letter-spacing: 0;
`;

export const Card = styled.article<{
  $bg?: string;
  $border?: string;
  $radius?: string;
  $pad?: string;
  $gap?: string;
}>`
  background: ${({ $bg, theme }) => $bg ?? theme.colors.white};
  border: 1px solid ${({ $border, theme }) => $border ?? theme.colors.border};
  border-radius: ${({ $radius, theme }) => $radius ?? theme.radii.xl};
  padding: ${({ $pad }) => $pad ?? '28px'};
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap ?? '12px'};
  min-width: 0;

  /* only a card you can open lifts — a card of plain copy stays put */
  &:has(a) {
    ${liftable};
  }

  ${mq.mobile} {
    padding: 20px;
  }
`;

export const DarkCard = styled(Card)`
  background: ${({ theme }) => theme.colors.navy};
  border-color: ${({ theme }) => theme.colors.darkBorder};
  color: ${({ theme }) => theme.colors.white};
`;

export const NumBadge = styled.span<{ $tint?: string; $size?: string }>`
  width: ${({ $size }) => $size ?? '42px'};
  height: ${({ $size }) => $size ?? '42px'};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ $tint, theme }) => $tint ?? theme.colors.tintPink};
  color: ${({ theme }) => theme.colors.ink};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 19px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
`;

/* -------------------------------------------------------------- actions */

const actionBase = css`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: ${({ theme }) => theme.layout.touch};
  padding: 16px 30px;
  border-radius: 14px;
  border: none;
  font-weight: 600;
  font-size: 16px;
  text-decoration: none;
  cursor: pointer;
  ${pressable};

  &:hover {
    text-decoration: none;
  }
`;

export const PrimaryButton = styled.button`
  ${actionBase};
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white};
`;

export const SolarButton = styled.button`
  ${actionBase};
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
`;

export const InkButton = styled.button`
  ${actionBase};
  padding: 14px 26px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 15px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
`;

export const OutlineButton = styled.button<{ $onDark?: boolean }>`
  ${actionBase};
  background: transparent;
  border: 1px solid ${({ $onDark, theme }) => ($onDark ? '#4A4380' : theme.colors.borderStrong)};
  color: ${({ $onDark, theme }) => ($onDark ? theme.colors.white : theme.colors.ink)};
`;

/** A chip-style toggle: used by filters, themes, sizes, view states. */
export const Chip = styled.button<{ $active?: boolean; $tint?: string }>`
  min-height: ${({ theme }) => theme.layout.touch};
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $active, $tint, theme }) =>
    $active ? ($tint ?? theme.colors.ink) : theme.colors.white};
  color: ${({ $active, $tint, theme }) =>
    $active ? ($tint ? theme.colors.ink : theme.colors.white) : theme.colors.ink};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  white-space: nowrap;
  transition: background ${dur.quick} ${ease.out}, border-color ${dur.quick} ${ease.out},
    color ${dur.quick} ${ease.out}, transform ${dur.tap} ${ease.pop};

  &:active {
    transform: scale(0.95);
  }
`;

export const TextLink = styled.a<{ $size?: string }>`
  font-size: ${({ $size }) => $size ?? '15px'};
  font-weight: 600;
`;

/* ---------------------------------------------------------------- forms */

export const Label = styled.label<{ $onDark?: boolean }>`
  font-size: 13px;
  font-weight: 600;
  color: ${({ $onDark, theme }) => ($onDark ? '#9A94C4' : theme.colors.ink)};
`;

const fieldBase = css`
  width: 100%;
  min-height: ${({ theme }) => theme.layout.touch};
  padding: 13px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 15px;
`;

export const Input = styled.input`
  ${fieldBase};
`;
export const TextArea = styled.textarea`
  ${fieldBase};
  min-height: 120px;
  resize: vertical;
  line-height: 1.55;
`;
export const Select = styled.select`
  ${fieldBase};
`;

export const DarkInput = styled.input`
  ${fieldBase};
  border-color: #38326b;
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white};
`;
export const DarkTextArea = styled.textarea`
  ${fieldBase};
  min-height: 120px;
  resize: vertical;
  border-color: #38326b;
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white};
`;

export const Note = styled.p<{ $color?: string }>`
  font-size: 13px;
  line-height: 1.55;
  color: ${({ $color, theme }) => $color ?? theme.colors.dim};
`;

/* --------------------------------------------------- mobile-only idioms */

/** The white sheet that overlaps the dark mobile header. */
export const Sheet = styled.div.attrs({ className: 'sheet' })`
  position: relative;
  z-index: 1;
  margin-top: -16px;
  border-radius: ${({ theme }) => theme.radii.sheet} ${({ theme }) => theme.radii.sheet} 0 0;
  background: ${({ theme }) => theme.colors.white};
  padding: 24px 18px 28px;
`;

/** Horizontal snap carousel used for designs, kits and plans on mobile. */
export const Rail = styled.div.attrs({ className: 'rail' })<{ $pad?: string }>`
  display: flex;
  gap: 14px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
  padding: ${({ $pad }) => $pad ?? '2px 18px 6px'};
  margin: 0 -18px;

  > * {
    scroll-snap-align: start;
    flex: 0 0 auto;
  }
`;

export const StickyBar = styled.div`
  position: sticky;
  bottom: 0;
  z-index: 5;
  margin-top: -1px;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 18px calc(12px + env(safe-area-inset-bottom, 0px));
  background: ${({ theme }) => theme.colors.white};
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  box-shadow: 0 -10px 30px rgba(16, 12, 48, 0.08);

  /* the bar arrives from under the fold rather than being there from frame one */
  animation: ${barUp} 520ms ${ease.out} both;
  animation-delay: 260ms;
`;

/** Bento tile with an oversized numeral, as used on the mobile boards. */
export const Bento = styled.div<{ $tint?: string; $span?: number }>`
  position: relative;
  overflow: hidden;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $tint, theme }) => $tint ?? theme.colors.surface};
  padding: 16px;
  grid-column: span ${({ $span }) => $span ?? 1};
  min-width: 0;
`;

export const BentoNum = styled.span`
  position: absolute;
  right: 8px;
  bottom: -14px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 68px;
  font-weight: 700;
  line-height: 1;
  color: rgba(26, 23, 48, 0.1);
  pointer-events: none;
`;
