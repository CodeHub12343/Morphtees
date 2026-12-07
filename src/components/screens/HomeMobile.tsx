'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { dur, ease, rise } from '@/styles/motion';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { BrandImage } from '@/components/art/BrandArt';
import { TeeArt } from '@/components/art/TeeArt';
import { TeeFlipButton, TeePhoto, TeeSwap, TeeToggle } from '@/components/art/TeePhoto';
import { ArcsIcon, ConceptSketch, MARKER_SWATCHES, SunIcon } from '@/components/art/Icons';
import { Rail, Sheet } from '@/components/ui/primitives';
import {
  benefits,
  KICKSTARTER_CTA,
  KICKSTARTER_URL,
  kits,
  platformFeatures,
  preorderNote,
  routes,
  sizes,
} from '@/data/site';
import { featured, heroDesign as pinnedHero, products, themes } from '@/data/products';
import { styles } from '@/data/styles';
import { supportFaqs } from '@/data/faqs';

const Dark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

/**
 * The mobile hero.
 *
 * The light in the background belongs to the product: a sun glow in the top
 * corner that strengthens when the tee is switched into sunlight, and a magenta
 * bloom at the foot of the stage. The tee itself is no longer penned inside a
 * bordered box — it stands on the field, which is what makes the top of the
 * page read as a hero rather than a header with a thumbnail under it.
 */
const HeroWrap = styled.section<{ $sun: boolean }>`
  position: relative;
  /* pulled up under the 73px navigation bar so the two share one background */
  margin-top: -73px;
  padding: 101px 18px 34px;
  color: ${({ theme }) => theme.colors.white};
  overflow: hidden;

  /* the sun, brighter once you step the tee into it */
  &::before {
    content: '';
    position: absolute;
    top: -150px;
    right: -110px;
    width: 340px;
    height: 340px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 196, 37, 0.55) 0%,
      rgba(255, 45, 149, 0.22) 45%,
      transparent 70%
    );
    opacity: ${({ $sun }) => ($sun ? 1 : 0.38)};
    transition: opacity 0.5s ease;
    pointer-events: none;
  }

  &::after {
    content: '';
    position: absolute;
    left: -90px;
    bottom: -160px;
    width: 320px;
    height: 320px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(124, 58, 237, 0.4) 0%, transparent 68%);
    pointer-events: none;
  }
`;

/**
 * The hero writes itself onto the page, one line after the next, with the tee
 * arriving last — the same cascade the desktop board uses.
 */
const HeroInner = styled.div`
  position: relative;
  z-index: 1;

  > * {
    animation: ${rise} 640ms ${ease.out} both;
  }
  > *:nth-child(1) { animation-delay: 40ms; }
  > *:nth-child(2) { animation-delay: 110ms; }
  > *:nth-child(3) { animation-delay: 180ms; }
  > *:nth-child(4) { animation-delay: 250ms; }
  > *:nth-child(5) { animation-delay: 330ms; }
  > *:nth-child(6) { animation-delay: 420ms; }
`;

const HeroEyebrow = styled.span`
  display: inline-block;
  margin-bottom: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 196, 37, 0.14);
  border: 1px solid rgba(255, 196, 37, 0.3);
  color: ${({ theme }) => theme.colors.solar};
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
`;

const HeroTitle = styled.h1`
  /* fills the width on a 430px phone without breaking on a 320px one */
  font-size: clamp(34px, 11.5vw, 46px);
  line-height: 0.98;
  letter-spacing: -1.4px;
  margin-bottom: 10px;

  span {
    color: ${({ theme }) => theme.colors.solar};
  }
`;

const HeroSub = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.lavenderDim};
  max-width: 300px;
`;

/** The tee on the open field, with the lighting controls under it. */
const HeroCard = styled.div<{ $bg: string }>`
  position: relative;
  margin-top: 18px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

const HeroCtas = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 18px;

  a {
    flex: 1 1 0;
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 999px;
    font-size: 14.5px;
    font-weight: 700;
    text-decoration: none;
  }

  a:first-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
    box-shadow: 0 14px 30px -14px rgba(255, 196, 37, 0.8);
  }

  a:last-child {
    border: 1px solid rgba(255, 255, 255, 0.28);
    color: ${({ theme }) => theme.colors.white};
  }
`;

const HeroBadge = styled.span`
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: #241f4a;
  color: ${({ theme }) => theme.colors.solar};
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.3px;
`;

const SunDot = styled.span<{ $on: boolean }>`
  position: absolute;
  z-index: 1;
  top: 0;
  right: 0;
  width: 34px;
  height: 34px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $on, theme }) => ($on ? theme.colors.solar : '#241F4A')};
  display: flex;
  align-items: center;
  justify-content: center;
`;

/** The whole tee is the lighting switch, so it needs no row of its own. */
const TeeStage = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
`;

const TeeTap = styled.button`
  position: absolute;
  inset: 0;
  z-index: 2;
  border: 0;
  padding: 0;
  background: transparent;
  cursor: pointer;
`;

const TapHint = styled.span`
  margin-top: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

/**
 * The body of the mobile landing page. The gap is deliberately generous: on a
 * phone every section arrives one at a time, and without real air between them
 * the page reads as one long unbroken column.
 */
const SheetBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 64px;
  padding: 28px 18px 0;

  > section {
    scroll-margin-top: 72px;
  }
`;

/** The hero trust line the desktop carries under its buttons. */
const TrustRow = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 14px 0 0;

  li {
    padding: 6px 11px;
    border-radius: 999px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    background: rgba(255, 255, 255, 0.05);
    color: ${({ theme }) => theme.colors.lavender};
    font-size: 11px;
    font-weight: 600;
  }
`;

/** Desktop's "What the solar ink does / What you do" split. */
const TruthCard = styled.div`
  border-radius: 22px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;

  h3 {
    font-size: 15px;
    margin-bottom: 6px;
  }
  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
    color: #4a4466;
  }
`;

const TruthSplit = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding-top: 16px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
`;

const ThemeChip = styled(Link)`
  flex: 0 0 auto;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

/* Kit prices as a 2-up card grid, the price set big so it reads at a glance. */
const KitGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const KitTile = styled.div<{ $hl?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 96px;
  padding: 14px;
  border-radius: 16px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $hl }) => ($hl ? 'linear-gradient(160deg, #FFF4D6 0%, #FFE39B 100%)' : '#fff')};

  span {
    font-size: 12.5px;
    line-height: 1.35;
    color: #4a4466;
  }
  strong {
    margin-top: auto;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-weight: 700;
    font-size: 20px;
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const SizeLabel = styled.p`
  margin: 18px 0 8px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.violet};
`;

const SizeStrip = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;

  span {
    padding: 7px 12px;
    border-radius: 10px;
    background: ${({ theme }) => theme.colors.surfaceAlt};
    font-size: 11.5px;
    font-weight: 600;
    color: #4a4466;
  }
`;

const HelpCard = styled.div<{ $bg: string }>`
  border-radius: 22px;
  background: ${({ $bg }) => $bg};
  padding: 22px 20px;

  h3 {
    font-size: 19px;
    letter-spacing: -0.3px;
  }
  p {
    margin: 8px 0 16px;
    font-size: 13px;
    line-height: 1.55;
    color: #4a4466;
  }
`;

const HelpLink = styled(Link)`
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  padding: 0 20px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const FaqRow = styled.div`
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};

  button {
    width: 100%;
    min-height: 52px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border: none;
    background: none;
    text-align: left;
    font-size: 14px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.ink};
  }
  button span {
    transition: transform ${dur.base} ${ease.pop};
  }
  button[aria-expanded='true'] span {
    transform: rotate(180deg);
  }

  p {
    margin: 0;
    padding: 0 0 16px;
    font-size: 13px;
    line-height: 1.6;
    color: #4a4466;
  }
`;

/**
 * The answer opens by growing its own row rather than appearing. The 0fr → 1fr
 * grid trick animates to the content's real height, which a max-height guess
 * cannot do; visibility keeps a closed answer out of the reading order.
 */
const FaqAnswer = styled.div<{ $open: boolean }>`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transition: grid-template-rows ${dur.base} ${ease.out}, opacity ${dur.base} ${ease.out},
    visibility ${dur.base};

  > div {
    overflow: hidden;
    min-height: 0;
  }
`;

const Bento = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
`;

const BentoWide = styled.div`
  grid-column: span 2;
  border-radius: 22px;
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 20px;
  display: flex;
  gap: 16px;
  align-items: center;

  h2 {
    font-size: 17px;
  }
  p {
    margin: 5px 0 0;
    font-size: 13px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.lavenderDim};
  }
`;

const BigNum = styled.span<{ $color?: string; $size?: string }>`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: ${({ $size }) => $size ?? '44px'};
  font-weight: 700;
  line-height: 1;
  color: ${({ $color, theme }) => $color ?? theme.colors.solar};
`;

const BentoTile = styled.div<{ $bg: string }>`
  border-radius: 22px;
  background: ${({ $bg }) => $bg};
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 150px;

  h2 {
    font-size: 16px;
  }
  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.45;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Swatches = styled.div`
  display: flex;
  gap: 5px;
  margin-top: auto;
  flex-wrap: wrap;

  span {
    width: 16px;
    height: 16px;
    border-radius: 999px;
    display: inline-block;
  }
`;

/* ------------------------------------------------- brand art on mobile */

/** A band that breaks the white sheet edge to edge. */
const Bleed = styled.div`
  margin: 0 -18px;
`;

/**
 * The lifestyle stage, the phone's version of the desktop band.
 *
 * A photo with a caption box dropped on it was the easy answer; this is the
 * argument instead — the picture fades into a dark field that carries the
 * claim, the three things that back it up, and what the kit promises.
 */
const LifeStage = styled.div`
  position: relative;
  background: radial-gradient(120% 90% at 10% 0%, #2d1f63 0%, #140f36 55%, #0b0a1f 100%);
  color: ${({ theme }) => theme.colors.white};
`;

/** The photograph, dissolving into the field below rather than ending on a cut. */
const LifeShot = styled.div`
  position: relative;
  height: 330px;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center 18%;
    border-radius: 0;
  }

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(180deg, transparent 52%, rgba(20, 15, 54, 0.75) 82%, #140f36 100%);
  }
`;

const LifeCopy = styled.div`
  position: relative;
  margin-top: -26px;
  padding: 0 18px 26px;

  h2 {
    font-size: 25px;
    line-height: 1.15;
    letter-spacing: -0.5px;
    margin: 10px 0 8px;
  }

  p {
    margin: 0;
    font-size: 14px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const LifeEyebrow = styled.span`
  display: inline-block;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 196, 37, 0.14);
  color: #ffc425;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
`;

/** The three things the photograph is evidence of. */
const LifePoints = styled.ul`
  display: grid;
  gap: 8px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 10px;
    align-items: baseline;
    padding: 12px 14px;
    border-radius: 16px;
    background: rgba(255, 255, 255, 0.06);
    border: 1px solid rgba(255, 255, 255, 0.14);
  }

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 14px;
    white-space: nowrap;
  }

  span {
    font-size: 12.5px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.lavenderDim};
  }
`;

/**
 * The promises, set as chips rather than the supplied ribbon: that artwork is a
 * 1164x108 strip, and at phone width it shrinks to an unreadable 30px band.
 */
const PromiseChips = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 7px 11px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-size: 11.5px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

/*
 * The three real states of one design as a colour bento: the solar view — what
 * the product actually does — runs tall down the left as the hero, with the
 * line art and the finished tee stacked beside it. All three stay on screen,
 * each in its own colour with a ghost number and a state tag.
 */
const ViewBento = styled.ol`
  display: grid;
  grid-template-columns: 1.08fr 0.92fr;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;

  /* View 01 top-right, View 02 tall-left, View 03 bottom-right. */
  > li:nth-child(1) {
    grid-column: 2;
    grid-row: 1;
  }
  > li:nth-child(2) {
    grid-column: 1;
    grid-row: 1 / span 2;
  }
  > li:nth-child(3) {
    grid-column: 2;
    grid-row: 2;
  }
`;

const ViewTile = styled.li<{ $tint: string; $accent: string; $feature?: boolean }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: ${({ $feature }) => ($feature ? 'column' : 'row')};
  align-items: center;
  gap: ${({ $feature }) => ($feature ? '10px' : '11px')};
  padding: ${({ $feature }) => ($feature ? '14px 14px 16px' : '10px 12px')};
  border-radius: 18px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
`;

const ViewGhost = styled.span<{ $accent: string; $feature?: boolean }>`
  position: absolute;
  top: ${({ $feature }) => ($feature ? '4px' : '0')};
  right: 10px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: ${({ $feature }) => ($feature ? '58px' : '40px')};
  line-height: 1;
  color: ${({ $accent }) => $accent};
  opacity: 0.15;
  pointer-events: none;
`;

const ViewPic = styled.div<{ $feature?: boolean }>`
  position: relative;
  flex: 0 0 auto;
  width: ${({ $feature }) => ($feature ? '100%' : '58px')};
`;

const ViewText = styled.div`
  position: relative;
  min-width: 0;
`;

const ViewTag = styled.span<{ $accent: string }>`
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const ViewHead = styled.strong<{ $feature?: boolean }>`
  display: block;
  margin-top: 6px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: ${({ $feature }) => ($feature ? '17px' : '14px')};
  line-height: 1.2;
  color: ${({ theme }) => theme.colors.ink};
`;

const ViewCopy = styled.span`
  display: block;
  margin-top: 3px;
  font-size: 12px;
  line-height: 1.4;
  color: #5c5775;
`;

/**
 * The indoor/sunlight pairs, stacked rather than scrolled.
 *
 * A side-scroller hides two of the three behind a swipe nobody makes. Stacked,
 * each pair gets the full width of the phone — and alternating which edge the
 * photo bleeds off, with the caption panel riding over the opposite corner,
 * keeps a plain vertical list from reading as three identical slabs.
 */
const SwitchStack = styled.ol`
  display: grid;
  gap: 30px;
  margin: 0;
  padding: 0;
  list-style: none;
`;

const SwitchItem = styled.li<{ $flip?: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: ${({ $flip }) => ($flip ? 'flex-start' : 'flex-end')};
`;

/** The photograph, running off one edge of the screen. */
const Shot = styled.div<{ $flip?: boolean; $tint: string }>`
  position: relative;
  width: calc(100% + 18px);
  align-self: ${({ $flip }) => ($flip ? 'flex-end' : 'flex-start')};
  margin-${({ $flip }) => ($flip ? 'right' : 'left')}: -18px;
  border-radius: ${({ $flip }) => ($flip ? '22px 0 0 22px' : '0 22px 22px 0')};
  overflow: hidden;
  box-shadow: 0 14px 30px -18px ${({ $tint }) => $tint};

  img {
    border-radius: 0;
  }
`;

/** The caption, overlapping the photo from the opposite side. */
const Note = styled.div<{ $flip?: boolean; $tint: string }>`
  position: relative;
  z-index: 1;
  width: 84%;
  margin-top: -30px;
  padding: 13px 15px 15px;
  border-radius: 18px;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-top: 3px solid ${({ $tint }) => $tint};
  box-shadow: 0 10px 26px -16px rgba(26, 23, 48, 0.5);

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    margin-bottom: 3px;
  }

  p {
    margin: 0;
    font-size: 12.5px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

/** The step number, sitting on the join between photo and caption. */
const StepDot = styled.span<{ $flip?: boolean; $tint: string }>`
  position: absolute;
  top: -16px;
  ${({ $flip }) => ($flip ? 'right: 14px;' : 'left: 14px;')}
  width: 34px;
  height: 34px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ $tint }) => $tint};
  color: ${({ theme }) => theme.colors.white};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-size: 14px;
  font-weight: 700;
`;

/** The marker-set row: the pack beside what it contains. */
const MarkerPack = styled.div`
  display: flex;
  gap: 14px;
  align-items: center;
  padding: 14px;
  border-radius: 22px;
  background: #140f36;
  color: ${({ theme }) => theme.colors.white};

  img {
    width: 108px;
    flex: 0 0 auto;
    border-radius: 14px;
  }

  h3 {
    font-size: 17px;
    margin: 0 0 4px;
  }

  p {
    margin: 0;
    font-size: 13px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const KitTicks = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;

  li {
    padding: 5px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.08);
    border: 1px solid rgba(255, 255, 255, 0.16);
    font-size: 11px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.lavender};
  }
`;

const SectionHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;

  h2 {
    font-size: 22px;
    letter-spacing: -0.4px;
  }
  a {
    font-size: 14px;
    font-weight: 600;
  }
`;

/**
 * The featured designs, as a grid rather than a swipe rail: the first design
 * runs the full width as a feature, the rest pair off below it. A carousel
 * showed one and a half cards and hid the rest behind a gesture.
 */
const FeatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
`;

/**
 * A plain box rather than a link: the flip button cannot live inside an anchor,
 * so the design name carries a stretched link across the card instead.
 *
 * `$feature` turns the card on its side for the first, full-width slot.
 */
const RailCard = styled.div<{ $bg: string; $feature?: boolean }>`
  position: relative;
  width: 100%;
  border-radius: 22px;
  overflow: hidden;
  background: ${({ $bg }) => $bg};
  color: ${({ theme }) => theme.colors.ink};
  display: flex;
  flex-direction: column;

  ${({ $feature }) =>
    $feature &&
    `
      grid-column: 1 / -1;
      flex-direction: row;
      align-items: stretch;
      border-radius: 26px;
    `}
`;

/** The right-hand half of the feature card. */
const FeatBody = styled.div`
  flex: 1 1 0;
  min-width: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  padding: 16px 16px 16px 4px;
`;

const FeatEyebrow = styled.span`
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
  color: ${({ theme }) => theme.colors.violet};
`;

const FeatBlurb = styled.p`
  margin: 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.muted};
`;

const FeatPrice = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-top: 2px;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 17px;
  }

  span {
    font-size: 11px;
    color: ${({ theme }) => theme.colors.dim};
  }
`;

const HeroCardLink = styled(Link)`
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  margin-top: 4px;
  color: #ffc425;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const RailLink = styled(Link)`
  color: inherit;
  text-decoration: none;

  &::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
  }

  &:hover {
    text-decoration: none;
  }

  &:focus-visible::after {
    outline: 2px solid #5b21b6;
    outline-offset: -3px;
  }
`;

const RailThumb = styled.div<{ $feature?: boolean }>`
  padding: 14px 14px 4px;
  display: flex;
  justify-content: center;
  position: relative;

  ${({ $feature }) =>
    $feature &&
    `
      flex: 0 0 48%;
      padding: 16px 8px 16px 14px;
      align-items: center;
    `}
`;

const RailBadge = styled.span`
  position: absolute;
  z-index: 2;
  top: 12px;
  left: 12px;
  padding: 5px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.white};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

/** Stacked, not side by side: at half a phone's width a name and a price on
 *  one line forces the name to wrap three times. */
const RailMeta = styled.div`
  background: ${({ theme }) => theme.colors.white};
  margin: 0 10px 10px;
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 11px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
`;

const RailName = styled.span`
  display: block;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
`;

const RailTheme = styled.span`
  display: block;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.dim};
  margin-top: 2px;
`;

/**
 * The five styles, as full-width rows instead of a swipe rail.
 *
 * Rows rather than a second card grid: the featured designs above already use
 * a grid, and five short rows stay scannable in a way five half-width cards do
 * not — each one gets its number, its name, what it is, and its price on one
 * line of reading.
 */
/*
 * The five styles as a colour-tinted bento: the flagship kit runs full width,
 * the other four tile two-up. Each tile carries its own colour, a big ghost
 * number and a behaviour tag, so the set reads as a designed board rather than
 * a plain price list.
 */
const StyleMosaic = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const StyleTile = styled(Link)<{ $tint: string; $accent: string; $feature?: boolean }>`
  position: relative;
  overflow: hidden;
  grid-column: ${({ $feature }) => ($feature ? '1 / -1' : 'auto')};
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: ${({ $feature }) => ($feature ? '116px' : '148px')};
  padding: 14px 15px 15px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
  &:focus-visible {
    outline: 2px solid ${({ $accent }) => $accent};
    outline-offset: 2px;
  }
`;

const TileNum = styled.span<{ $accent: string; $feature?: boolean }>`
  position: absolute;
  top: ${({ $feature }) => ($feature ? '4px' : '2px')};
  right: 14px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: ${({ $feature }) => ($feature ? '64px' : '58px')};
  line-height: 1;
  color: ${({ $accent }) => $accent};
  opacity: 0.16;
  pointer-events: none;
`;

const TileTag = styled.span<{ $accent: string }>`
  align-self: flex-start;
  position: relative;
  padding: 3px 9px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const TileTitle = styled.strong<{ $feature?: boolean }>`
  position: relative;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: ${({ $feature }) => ($feature ? '17px' : '14px')};
  line-height: 1.2;
`;

const TileBody = styled.span`
  position: relative;
  font-size: 12px;
  line-height: 1.4;
  color: #5c5775;
`;

/** The one-word solar behaviour each style has, for its tag. */
function styleTag(s: { blank: boolean; sun: string }): string {
  if (s.blank) return 'Blank';
  if (s.sun === 'background') return 'Solar print';
  if (s.sun === 'strokes') return 'Solar ink';
  return 'No solar';
}

export const RowLink = styled(Link)`
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 48px;
  margin-top: 12px;
  padding: 0 16px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  text-decoration: none;
  color: ${({ theme }) => theme.colors.ink};
  font-size: 14px;
  font-weight: 600;

  &:hover {
    text-decoration: none;
  }
`;

const PortalCard = styled.section`
  border-radius: 26px;
  background: ${({ theme }) => theme.colors.violetPanel};
  color: ${({ theme }) => theme.colors.white};
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  h2 {
    font-size: 24px;
    line-height: 1.1;
    letter-spacing: -0.6px;
  }
`;

const PortalBadge = styled.span`
  align-self: flex-start;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.blue};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

const Sketches = styled.div`
  display: flex;
  gap: 8px;

  > div {
    flex: 1 1 0;
    aspect-ratio: 3 / 4;
    border-radius: 14px;
    background: ${({ theme }) => theme.colors.white};
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const SolarCta = styled(Link)`
  min-height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-weight: 700;
  font-size: 15px;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const MiniGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
`;

const MiniCard = styled.div<{ $tint: string }>`
  border-radius: 18px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 14px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  > span:first-child {
    width: 28px;
    height: 28px;
    border-radius: 9px;
    background: ${({ $tint }) => $tint};
  }
`;

const MiniTitle = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 13px;
  line-height: 1.3;
`;

const MiniBody = styled.span`
  font-size: 12px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.muted};
`;

const PreorderCard = styled.section`
  border-radius: 26px;
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white};
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  h2 {
    font-size: 23px;
    letter-spacing: -0.5px;
    line-height: 1.1;
  }
  p,
  label {
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
    color: #ffe4f2;
  }
  label {
    font-size: 12px;
    font-weight: 600;
  }
  input {
    width: 100%;
    padding: 14px;
    border-radius: 13px;
    border: none;
    font-size: 15px;
    min-height: 48px;
  }
  button {
    min-height: 48px;
    border-radius: 13px;
    border: none;
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.white};
    font-weight: 700;
    font-size: 15px;
  }
`;

/** The four the desktop features, plus one more so the rail has somewhere to go.
 *  Derived from the catalogue, so a renamed design can never empty this rail. */
/** The three indoor/sunlight pairs, in the order they build the argument. */
const SWITCHES = [
  {
    piece: 'pair-dragon',
    tint: '#7C3AED',
    title: 'Straight out of the pack',
    body: 'Uncolored line art indoors; outside, the background alone comes alive.',
  },
  {
    piece: 'pair-astro',
    tint: '#FF2D95',
    title: 'Colored in',
    body: 'Your marker colors hold steady. The background does all the changing.',
  },
  {
    piece: 'pair-lion',
    tint: '#F2A413',
    title: 'Hidden until it is sunny',
    body: 'Indoors the solar ink sits near-invisible around the drawing.',
  },
] as const;

const mobileFeatured = [...featured, ...products.filter((p) => !featured.includes(p)).slice(0, 1)];

/** Same five the desktop lists, so the two can no longer drift apart. */
const mobileBenefits = benefits;

const homeFaqs = supportFaqs.slice(0, 3);

const shortStyle: Record<string, string> = {
  'solar-kit': 'Printed solar background + markers.',
  classic: 'Line art + markers, no solar.',
  'full-solar': 'Your own strokes react.',
  'blank-solar': 'Blank tee, solar markers.',
  'blank-creative': 'Blank tee, permanent markers.',
};

/*
 * The creator-economy showcase, built in the same colour-bento language the rest
 * of the phone page uses: a full-width gradient feature tile for the Creator
 * Program, with the other destinations tiling two-up below it — each with its
 * own tint, a ghost number and a behaviour tag. Not a plain list of links.
 */
const ProgramMosaic = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const ProgramFeature = styled(Link)`
  position: relative;
  overflow: hidden;
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border-radius: 22px;
  background: radial-gradient(130% 150% at 0% 0%, #2d1f63 0%, #140f36 60%, #0b0a1f 100%);
  color: ${({ theme }) => theme.colors.white};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const ProgramFeatTag = styled.span`
  align-self: flex-start;
  padding: 5px 11px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const ProgramFeatTitle = styled.strong`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 22px;
  line-height: 1.12;
  letter-spacing: -0.3px;
`;

const ProgramFeatBody = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

const ProgramFeatCta = styled.span`
  margin-top: 4px;
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.solar};
`;

const ProgramTile = styled(Link)<{ $tint: string; $accent: string }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 168px;
  padding: 14px 15px 15px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
  &:focus-visible {
    outline: 2px solid ${({ $accent }) => $accent};
    outline-offset: 2px;
  }
`;

const ProgramTileCta = styled.span<{ $accent: string }>`
  position: relative;
  margin-top: auto;
  font-size: 12.5px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
`;

export function HomeMobile() {
  const [sun, setSun] = useState(true);
  /** Which featured card is flipped to its line art; touch has no hover. */
  const [flip, setFlip] = useState<string | null>(null);
  /** The hero carries a real design, so both states are the same tee. */
  const heroDesign = pinnedHero;
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <Dark>
      <MobileTop>
        <HeroWrap $sun={sun}>
          <HeroInner>
            <HeroEyebrow>SOLAR-ACTIVE COLOR ART TEES</HeroEyebrow>
            <HeroTitle>
              Color it in.
              <br />
              Take it <span>outside.</span>
            </HeroTitle>
            <HeroSub>The background printed around your artwork wakes up in daylight.</HeroSub>

            <HeroCtas>
              <a href={KICKSTARTER_URL} target="_blank" rel="noopener noreferrer">
                {KICKSTARTER_CTA}
              </a>
              <Link href={routes.shop}>Shop 20 designs</Link>
            </HeroCtas>

            <HeroCard $bg={sun ? '#1B1448' : '#15123A'}>
              <HeroBadge>{sun ? 'IN SUNLIGHT' : 'INDOORS'}</HeroBadge>
              <SunDot $on={sun}>
                <SunIcon stroke={sun ? '#1A1730' : '#8F89B8'} />
              </SunDot>
              <TeeStage>
                <TeeToggle slug={heroDesign.slug} name={heroDesign.name} sun={sun} width={252} />
                <TapHint aria-hidden="true">
                  {sun ? 'Tap the tee to see it indoors' : 'Tap the tee to see it in sunlight'}
                </TapHint>
                <TeeTap
                  type="button"
                  aria-label="Show the tee in sunlight"
                  aria-pressed={sun}
                  onClick={() => setSun((v) => !v)}
                />
              </TeeStage>
              <HeroCardLink href={routes.product(heroDesign.slug)}>
                See {heroDesign.name} →
              </HeroCardLink>
            </HeroCard>

            <TrustRow>
              <li>Launching on Kickstarter</li>
              <li>Back us early</li>
              <li>Kid-safe markers</li>
            </TrustRow>
          </HeroInner>
        </HeroWrap>
      </MobileTop>

      <SheetBody>
        <section id="how-mobile">
          <Bento>
            <BentoWide>
              <BigNum>01</BigNum>
              <div>
                <h2>It arrives already printed</h2>
                <p>Line art, plus solar ink in the background around it. Never inside the drawing.</p>
              </div>
            </BentoWide>

            <BentoTile $bg="#FFE9F4">
              <BigNum $color="#B4245C" $size="34px">
                02
              </BigNum>
              <h2>You color it</h2>
              <p>Permanent fabric markers, included.</p>
              <Swatches aria-hidden="true">
                {MARKER_SWATCHES.map((c) => (
                  <span key={c} style={{ background: c }} />
                ))}
              </Swatches>
            </BentoTile>

            <BentoTile $bg="#FFF4D6">
              <BigNum $color="#92610A" $size="34px">
                03
              </BigNum>
              <h2>The sun finishes it</h2>
              <p>Background bursts into color outdoors.</p>
              <div style={{ marginTop: 'auto' }}>
                <ArcsIcon />
              </div>
            </BentoTile>
          </Bento>

          <TruthCard style={{ marginTop: 16 }}>
            <div>
              <h3>What the solar ink does</h3>
              <p>
                Photochromic ink is screen-printed into the front print panel during manufacturing,
                around the illustration — never across the whole shirt. UV light in natural sunlight
                switches it from near-invisible to bright color, and it fades back indoors.
              </p>
            </div>
            <TruthSplit>
              <div>
                <h3>What you do</h3>
                <p>
                  You color inside the lines with permanent fabric markers. Markers and solar ink are
                  two separate components — you never apply the solar background yourself.
                </p>
              </div>
            </TruthSplit>
          </TruthCard>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 4 }}>
            Three views of one tee
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.5, color: '#5C5775' }}>
            What arrives, what the sun does, and what it looks like once you have colored it in.
          </p>
          <ViewBento>
            <ViewTile $tint="#EEF3FF" $accent="#3B6FE0">
              <ViewGhost $accent="#3B6FE0" aria-hidden="true">
                01
              </ViewGhost>
              <ViewPic>
                <TeePhoto slug={pinnedHero.slug} name={pinnedHero.name} v="lineart" width={58} />
              </ViewPic>
              <ViewText>
                <ViewTag $accent="#3B6FE0">Arrives</ViewTag>
                <ViewHead>Line art only</ViewHead>
                <ViewCopy>Uncolored, in the box.</ViewCopy>
              </ViewText>
            </ViewTile>

            <ViewTile
              $tint="linear-gradient(165deg, #FFF4D6 0%, #FFE39B 100%)"
              $accent="#E8930C"
              $feature
            >
              <ViewGhost $accent="#E8930C" $feature aria-hidden="true">
                02
              </ViewGhost>
              <ViewPic $feature>
                <TeePhoto slug={pinnedHero.slug} name={pinnedHero.name} v="sun" width={170} />
              </ViewPic>
              <ViewText>
                <ViewTag $accent="#E8930C">In the sun</ViewTag>
                <ViewHead $feature>Solar background</ViewHead>
                <ViewCopy>Daylight lights the printed background around the art.</ViewCopy>
              </ViewText>
            </ViewTile>

            <ViewTile $tint="#FFE9F4" $accent="#FF2D95">
              <ViewGhost $accent="#FF2D95" aria-hidden="true">
                03
              </ViewGhost>
              <ViewPic>
                <TeePhoto slug={pinnedHero.slug} name={pinnedHero.name} v="full" width={58} />
              </ViewPic>
              <ViewText>
                <ViewTag $accent="#FF2D95">Colored</ViewTag>
                <ViewHead>Fully colored</ViewHead>
                <ViewCopy>After your markers.</ViewCopy>
              </ViewText>
            </ViewTile>
          </ViewBento>
        </section>

        <section>
          <Bleed>
            <LifeStage>
              <LifeShot>
                <BrandImage piece="wearing" radius={0} alt="" />
              </LifeShot>
              <LifeCopy>
                <LifeEyebrow>OUT IN THE SUN</LifeEyebrow>
                <h2>Your artwork, worn outside</h2>
                <p>
                  The colors you put inside the lines are permanent and stay exactly as you drew
                  them. Everything that changes is the background printed around the drawing —
                  near-invisible indoors, bright in daylight, back to normal when you come in.
                </p>
                <LifePoints>
                  <li>
                    <strong>You color it</strong>
                    <span>Permanent fabric markers, inside the lines.</span>
                  </li>
                  <li>
                    <strong>The sun lights it</strong>
                    <span>Only the printed background reacts to daylight.</span>
                  </li>
                  <li>
                    <strong>It resets indoors</strong>
                    <span>The backdrop fades back; your work does not.</span>
                  </li>
                </LifePoints>
                <PromiseChips>
                  <li>Solar active ink</li>
                  <li>Color the line art</li>
                  <li>Vibrant outdoor colors</li>
                  <li>Fun for all ages</li>
                  <li>Safe &amp; non-toxic</li>
                </PromiseChips>
              </LifeCopy>
            </LifeStage>
          </Bleed>
        </section>

        <section>
          <SectionHead>
            <h2>Featured designs</h2>
            <Link href={routes.shop}>All 20 →</Link>
          </SectionHead>
          <FeatGrid>
            {mobileFeatured.map((p, i) => {
              const feature = i === 0;
              return (
                <RailCard key={p.slug} $bg={p.bg} $feature={feature}>
                  <RailThumb $feature={feature}>
                    <RailBadge>{p.badge.toUpperCase()}</RailBadge>
                    <TeeSwap
                      slug={p.slug}
                      name={p.name}
                      width={feature ? 150 : 144}
                      tag={false}
                      flipped={flip === p.slug}
                    />
                    <TeeFlipButton
                      on={flip === p.slug}
                      name={p.name}
                      onToggle={() => setFlip((f) => (f === p.slug ? null : p.slug))}
                      style={{ left: '50%', bottom: feature ? 4 : -10, transform: 'translateX(-50%)' }}
                    />
                  </RailThumb>

                  {feature ? (
                    <FeatBody>
                      <FeatEyebrow>{p.theme}</FeatEyebrow>
                      <RailLink href={routes.product(p.slug)}>
                        <RailName style={{ fontSize: 18, lineHeight: 1.2 }}>{p.name}</RailName>
                      </RailLink>
                      <FeatBlurb>{p.blurb}</FeatBlurb>
                      <FeatPrice>
                        <span>{p.badge}</span>
                      </FeatPrice>
                    </FeatBody>
                  ) : (
                    <RailMeta>
                      <RailLink href={routes.product(p.slug)}>
                        <RailName style={{ fontSize: 13.5 }}>{p.name}</RailName>
                      </RailLink>
                      <RailTheme>{p.theme.toLowerCase()}</RailTheme>
                    </RailMeta>
                  )}
                </RailCard>
              );
            })}
          </FeatGrid>

          <h3 style={{ fontSize: 15, margin: '18px 0 0' }}>Browse by theme</h3>
          <Rail $pad="12px 18px 6px">
            {themes.map((t) => (
              <ThemeChip key={t} href={routes.shop}>
                {t}
              </ThemeChip>
            ))}
          </Rail>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 4 }}>
            Watch it switch
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.5, color: '#5C5775' }}>
            The same shirt, indoors and in daylight.
          </p>
          <SwitchStack>
            {SWITCHES.map((sw, i) => {
              const flip = i % 2 === 1;
              return (
                <SwitchItem key={sw.piece} $flip={flip}>
                  <Shot $flip={flip} $tint={sw.tint}>
                    <BrandImage piece={sw.piece} radius={0} />
                  </Shot>
                  <Note $flip={flip} $tint={sw.tint}>
                    <StepDot $flip={flip} $tint={sw.tint} aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </StepDot>
                    <strong>{sw.title}</strong>
                    <p>{sw.body}</p>
                  </Note>
                </SwitchItem>
              );
            })}
          </SwitchStack>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 12 }}>
            What you color with
          </h2>
          <MarkerPack>
            <BrandImage piece="marker-set" radius={14} alt="" />
            <div>
              <h3>12 permanent markers</h3>
              <p>
                Included with every marker kit. They go on the line art, never on the solar ink —
                the two are separate components.
              </p>
              <KitTicks>
                <li>Bold color</li>
                <li>Fabric safe</li>
                <li>Permanent ink</li>
                <li>Long lasting</li>
              </KitTicks>
            </div>
          </MarkerPack>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 4 }}>
            Five ways to make one
          </h2>
          <p style={{ margin: '0 0 12px', fontSize: 14, lineHeight: 1.5, color: '#5C5775' }}>
            Printed or blank, solar or not.
          </p>
          <StyleMosaic>
            {styles.map((s, i) => {
              const feature = i === 0;
              return (
                <StyleTile
                  key={s.slug}
                  href={routes.style(s.slug)}
                  $tint={s.tint}
                  $accent={s.accent}
                  $feature={feature}
                >
                  <TileNum $accent={s.accent} $feature={feature} aria-hidden="true">
                    {`0${i + 1}`}
                  </TileNum>
                  <TileTag $accent={s.accent}>{styleTag(s)}</TileTag>
                  <TileTitle $feature={feature}>{s.title}</TileTitle>
                  <TileBody>{shortStyle[s.slug]}</TileBody>
                </StyleTile>
              );
            })}
          </StyleMosaic>
          <RowLink href={routes.compare}>
            Compare all five side by side <span aria-hidden="true">→</span>
          </RowLink>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 4 }}>
            Kits and sizes
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 14, lineHeight: 1.5, color: '#5C5775' }}>
            Pricing and reward tiers go live with our Kickstarter campaign.
          </p>
          <KitGrid>
            {kits.map((k) => (
              <KitTile key={k.name} $hl={k.name.startsWith('Premium')}>
                <span>{k.name}</span>
              </KitTile>
            ))}
          </KitGrid>
          <SizeLabel>Available sizes</SizeLabel>
          <SizeStrip>
            {sizes.map((z) => (
              <span key={z}>{z}</span>
            ))}
          </SizeStrip>
        </section>

        <PortalCard>
          <PortalBadge>AI CREATION PORTAL</PortalBadge>
          <h2>
            Describe it.
            <br />
            We draw it.
          </h2>
          <Sketches aria-hidden="true">
            {[5, 3.5, 2.5].map((s) => (
              <div key={s}>
                <ConceptSketch stroke={s} />
              </div>
            ))}
          </Sketches>
          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: '#A9A2D0' }}>
            AI line art from $10, or a human designer from $20.
          </p>
          <SolarCta href={routes.portal}>Start creating</SolarCta>
        </PortalCard>

        <section>
          <SectionHead>
            <h2>The creator economy</h2>
            <Link href={routes.marketplace}>Marketplace →</Link>
          </SectionHead>
          <p style={{ margin: '-6px 0 12px', fontSize: 14, lineHeight: 1.5, color: '#5C5775' }}>
            Create, sell and partner — everything beyond our own designs.
          </p>
          <ProgramMosaic>
            {(() => {
              const feature = platformFeatures.find((f) => f.feature) ?? platformFeatures[0];
              const tiles = platformFeatures.filter((f) => !f.feature);
              return (
                <>
                  <ProgramFeature href={feature.href}>
                    <ProgramFeatTag>{feature.tag}</ProgramFeatTag>
                    <ProgramFeatTitle>{feature.title}</ProgramFeatTitle>
                    <ProgramFeatBody>{feature.body}</ProgramFeatBody>
                    <ProgramFeatCta>
                      {feature.cta} <span aria-hidden="true">→</span>
                    </ProgramFeatCta>
                  </ProgramFeature>
                  {tiles.map((t, i) => (
                    <ProgramTile key={t.key} href={t.href} $tint={t.tint} $accent={t.accent}>
                      <TileNum $accent={t.accent} aria-hidden="true">{`0${i + 1}`}</TileNum>
                      <TileTag $accent={t.accent}>{t.tag}</TileTag>
                      <TileTitle>{t.title}</TileTitle>
                      <TileBody>{t.body}</TileBody>
                      <ProgramTileCta $accent={t.accent}>
                        {t.cta} <span aria-hidden="true">→</span>
                      </ProgramTileCta>
                    </ProgramTile>
                  ))}
                </>
              );
            })()}
          </ProgramMosaic>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 14 }}>
            Why families choose MorphTees
          </h2>
          <MiniGrid>
            {mobileBenefits.map((b) => (
              <MiniCard key={b.title} $tint={b.tint}>
                <span aria-hidden="true" />
                <MiniTitle>{b.title}</MiniTitle>
                <MiniBody>{b.body}</MiniBody>
              </MiniCard>
            ))}
          </MiniGrid>
          <Bleed style={{ marginTop: 16 }}>
            <BrandImage piece="facts" radius={0} />
          </Bleed>
        </section>

        <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <HelpCard $bg="#FFF9E8">
            <h3>Custom printing &amp; bulk quotes</h3>
            <p>
              Upload your own artwork or an AI design, choose a style, quantity and size split, and
              our team reviews it and sends you a quotation. Prices are not generated automatically.
            </p>
            <HelpLink href={routes.customPrint}>Request a printing quote</HelpLink>
          </HelpCard>
          <HelpCard $bg="#EEF4FF">
            <h3>Need help with a design idea?</h3>
            <p>
              Send our designers your idea in your own words, attach reference images, and pick the
              kind of help you want. We reply with concepts you can approve before printing.
            </p>
            <HelpLink href={routes.support}>Talk to our design team</HelpLink>
          </HelpCard>
        </section>

        <section>
          <h2 style={{ fontSize: 22, letterSpacing: '-0.4px', marginBottom: 10 }}>
            Questions people ask first
          </h2>
          {homeFaqs.map((f, i) => (
            <FaqRow key={f.q}>
              <button
                type="button"
                aria-expanded={openFaq === i}
                aria-controls={`home-faq-${i}`}
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                {f.q}
                <span aria-hidden="true">{openFaq === i ? '−' : '+'}</span>
              </button>
              <FaqAnswer id={`home-faq-${i}`} $open={openFaq === i}>
                <div>
                  <p>{f.a}</p>
                </div>
              </FaqAnswer>
            </FaqRow>
          ))}
          <RowLink href={routes.support}>
            All questions and support <span aria-hidden="true">→</span>
          </RowLink>
        </section>

        <PreorderCard>
          <h2>Pre-order the first run</h2>
          <p>{preorderNote}</p>
          <label htmlFor="mail">Email address</label>
          <input id="mail" type="email" placeholder="you@example.com" />
          <button type="button">Join the list</button>
        </PreorderCard>

        <MobileFooter />
      </SheetBody>
    </Dark>
  );
}
