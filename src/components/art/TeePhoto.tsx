'use client';

import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { art, type ProductView } from '@/data/products';
import { useInView } from '@/components/motion/Reveal';
import { bloom, dur, ease, sunSweep } from '@/styles/motion';

/**
 * A tee mock-up for one design.
 *
 * The design is screen-printed into a single front panel on the chest — not
 * across the whole shirt — so the mock-up shows the flat artwork placed inside a
 * bounded chest panel on a plain tee, exactly as it prints in production. The
 * indoor and sunlight views are the same artwork in two lighting states, never
 * two different pictures.
 */

/**
 * The blank tee photograph every mock-up is built on: the real garment, cut out
 * to a transparent background with the print area left as clean fabric.
 * Swapping this one file (and the panel numbers below) re-skins the whole site.
 */
const TEE_BASE = '/brand/tee-base.webp';
const TEE_RATIO = '587 / 630';

/** Where the print square sits on that photo, as a fraction of its box. */
const PANEL = { left: '24.87%', top: '21.11%', width: '49.91%', height: '49.84%' };

/** ProductView → the flat (tee-less) artwork file for that lighting/colour. */
const FLAT: Record<ProductView, 'line' | 'marker' | 'sun' | 'full'> = {
  lineart: 'line',
  marker: 'marker',
  sun: 'sun',
  full: 'full',
  concept: 'full',
};

const Frame = styled.div<{ $w: number; $flipped?: boolean }>`
  position: relative;
  width: 100%;
  max-width: ${({ $w }) => $w}px;
  aspect-ratio: ${TEE_RATIO};
  margin: 0 auto;
  overflow: hidden;
  /* Keep the print's multiply blend inside the mock-up. */
  isolation: isolate;

  /* The reveal layer rests hidden and fades in on hover/focus/flip. */
  .reveal {
    opacity: 0;
  }

  &:hover .reveal,
  &:focus-within .reveal {
    opacity: 1;
  }

  &:hover .at-rest,
  &:focus-within .at-rest {
    opacity: 0;
  }

  /* Touch has no hover, so a card can also be flipped by a tap. */
  ${({ $flipped }) =>
    $flipped &&
    `.reveal { opacity: 1; } .at-rest { opacity: 0; }`}
`;

/** The garment itself — one photo, shared by every layer in a Frame. */
const TeeBase = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: contain;
`;

/**
 * The artwork, sitting in the screen-printing square only. `multiply` lets the
 * shirt's own shading and folds show through, so it reads as ink on fabric
 * rather than a sticker laid on top.
 */
const Print = styled.img`
  position: absolute;
  left: ${PANEL.left};
  top: ${PANEL.top};
  width: ${PANEL.width};
  height: ${PANEL.height};
  object-fit: cover;
  mix-blend-mode: multiply;
  transition: opacity 0.5s ${ease.light};
`;

/**
 * The signature motion: a band of daylight crosses the shirt the first time
 * you see it, which is the one thing this product actually does. It runs once
 * per tee, never loops, and is purely decorative — the state tag, not the
 * animation, is what tells you which lighting you are looking at.
 */
const Sweep = styled.span`
  position: absolute;
  top: -12%;
  bottom: -12%;
  left: 0;
  width: 46%;
  z-index: 3;
  pointer-events: none;
  background: linear-gradient(
    100deg,
    rgba(255, 213, 120, 0) 0%,
    rgba(255, 224, 150, 0.34) 42%,
    rgba(255, 252, 235, 0.52) 52%,
    rgba(255, 213, 120, 0) 100%
  );
  filter: blur(11px);
  opacity: 0;
  animation: ${sunSweep} ${dur.sweep} ${ease.light} both;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

/** The stage brightening for a moment when a tee is switched into the sun. */
const Bloom = styled.span`
  position: absolute;
  left: 50%;
  top: 46%;
  width: 150%;
  aspect-ratio: 1;
  translate: -50% -50%;
  border-radius: 50%;
  pointer-events: none;
  background: radial-gradient(circle, rgba(255, 196, 37, 0.42), transparent 62%);
  animation: ${bloom} 900ms ${ease.light} both;

  @media (prefers-reduced-motion: reduce) {
    display: none;
  }
`;

/**
 * The state tag on a card: it names the lighting you are looking at, so the
 * sunlight view that greets you is never mistaken for what arrives in the box.
 */
const Tag = styled.span`
  position: absolute;
  left: 50%;
  bottom: 0;
  transform: translateX(-50%);
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(20, 17, 42, 0.88);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.7px;
  white-space: nowrap;
  pointer-events: none;
  transition: opacity 0.4s ease;
`;

const SunTag = styled(Tag)`
  color: #ffc425;
`;

const LineTag = styled(Tag)`
  color: #ffffff;
  opacity: 0;
`;

/** One static view. */
export function TeePhoto({
  slug,
  name,
  v = 'lineart',
  width = 320,
  priority = false,
}: {
  slug: string;
  name: string;
  v?: ProductView;
  width?: number;
  priority?: boolean;
}) {
  return (
    <Frame $w={width} role="img" aria-label={`${name} — ${LABELS[v]}`}>
      <TeeBase src={TEE_BASE} alt="" aria-hidden="true" loading={priority ? 'eager' : 'lazy'} decoding="async" />
      <Print src={art(slug, FLAT[v])} alt="" aria-hidden="true" loading={priority ? 'eager' : 'lazy'} decoding="async" />
    </Frame>
  );
}

export const LABELS: Record<ProductView, string> = {
  lineart: 'line art on a white tee, indoors',
  marker: 'colored with permanent markers, indoors',
  sun: 'in sunlight, solar background active around the line art',
  full: 'colored and in sunlight',
  concept: 'indoor and sunlight views side by side',
};

/**
 * Card art: the design rests in its sunlight state, because the lit backdrop is
 * what makes the product read at a glance, and fades to the indoor line art on
 * hover or focus. A tag names the state either way — the tee that ships is the
 * uncolored line art, and a card must never imply otherwise.
 */
export function TeeSwap({
  slug,
  name,
  width = 320,
  tag = true,
  flipped = false,
}: {
  slug: string;
  name: string;
  width?: number;
  /** Drop the state tag where the surrounding copy already says it. */
  tag?: boolean;
  /** Held by the card on touch, where there is no hover to reveal the line art. */
  flipped?: boolean;
}) {
  const { ref, seen, delay } = useInView<HTMLDivElement>();

  return (
    <Frame
      ref={ref}
      $w={width}
      $flipped={flipped}
      className="tee-swap"
      role="img"
      aria-label={`${name} — ${LABELS.sun}`}
    >
      {seen && <Sweep aria-hidden="true" style={{ animationDelay: `${delay}ms` }} />}
      <TeeBase src={TEE_BASE} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <Print className="at-rest" src={art(slug, 'sun')} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      <Print className="reveal" src={art(slug, 'line')} alt="" aria-hidden="true" loading="lazy" decoding="async" />
      {tag && (
        <>
          <SunTag className="at-rest" aria-hidden="true">
            IN SUNLIGHT
          </SunTag>
          <LineTag className="reveal" aria-hidden="true">
            LINE ART YOU COLOR
          </LineTag>
        </>
      )}
    </Frame>
  );
}

const Square = styled.div<{ $w: number }>`
  position: relative;
  width: 100%;
  max-width: ${({ $w }) => $w}px;
  margin: 0 auto;
  border-radius: 18px;
  overflow: hidden;
  background: ${({ theme }) => theme.colors.white};

  img {
    display: block;
    width: 100%;
    height: auto;
  }
`;

/** The flat artwork on its own, for close-ups of the line work. */
export function ArtPhoto({
  slug,
  name,
  v = 'line',
  width = 420,
}: {
  slug: string;
  name: string;
  v?: 'line' | 'marker' | 'sun' | 'full';
  width?: number;
}) {
  return (
    <Square $w={width}>
      <img src={art(slug, v)} alt={`${name} artwork — ${v === 'line' ? 'line work close up' : v}`} loading="lazy" decoding="async" />
    </Square>
  );
}

/**
 * Counts the moments daylight arrives on a tee: once when it first comes into
 * view already lit, and once more each time a reader switches it into the sun.
 * The count is the animation key — bumping it replays the sweep, which a CSS
 * animation will not do on its own.
 */
function useSunArrivals(sun: boolean, seen: boolean) {
  const [count, setCount] = useState(0);
  const was = useRef(sun);

  useEffect(() => {
    if (!seen) return;
    if (count === 0 && sun) setCount(1);
    if (was.current !== sun) {
      was.current = sun;
      if (sun) setCount((n) => n + 1);
    }
  }, [sun, seen, count]);

  return count;
}

/**
 * Indoors / in-sunlight for one design. Both files are loaded up front and
 * cross-faded, so stepping into the sun never shows an empty stage.
 *
 * The two views differ ONLY in the printed background: the line art is the same
 * drawing in both, which is what the product actually does.
 */
export function TeeToggle({
  slug,
  name,
  sun,
  width = 320,
  indoorView = 'lineart',
  sunView = 'sun',
}: {
  slug: string;
  name: string;
  sun: boolean;
  width?: number;
  indoorView?: ProductView;
  sunView?: ProductView;
}) {
  const { ref, seen } = useInView<HTMLDivElement>();
  const lit = useSunArrivals(sun, seen);

  return (
    <Frame
      ref={ref}
      $w={width}
      role="img"
      aria-label={`${name} — ${LABELS[sun ? sunView : indoorView]}`}
    >
      {lit > 0 && <Bloom key={`bloom-${lit}`} aria-hidden="true" />}
      {lit > 0 && <Sweep key={`sweep-${lit}`} aria-hidden="true" />}
      <TeeBase src={TEE_BASE} alt="" aria-hidden="true" decoding="async" />
      <Print
        style={{ opacity: sun ? 0 : 1 }}
        src={art(slug, FLAT[indoorView])}
        alt=""
        aria-hidden="true"
        decoding="async"
      />
      <Print
        style={{ opacity: sun ? 1 : 0 }}
        src={art(slug, FLAT[sunView])}
        alt=""
        aria-hidden="true"
        decoding="async"
      />
    </Frame>
  );
}


/* ------------------------------------------------------ tap to flip */

const FlipButton = styled.button`
  position: absolute;
  z-index: 2;
  min-width: 44px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 4px;
  border: 0;
  background: none;
  cursor: pointer;

  span {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    padding: 5px 10px;
    border-radius: 999px;
    background: rgba(20, 17, 42, 0.88);
    color: #ffc425;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.6px;
    white-space: nowrap;
  }

  &[aria-pressed='true'] span {
    color: #ffffff;
  }

  &:focus-visible span {
    outline: 2px solid #ffc425;
    outline-offset: 2px;
  }
`;

/**
 * The control that flips one card between its sunlight and line-art states.
 *
 * It sits beside the card's link rather than inside it — a button nested in an
 * anchor is invalid markup, and on touch the tap would race the navigation.
 */
export function TeeFlipButton({
  on,
  onToggle,
  name,
  style,
}: {
  on: boolean;
  onToggle: () => void;
  name: string;
  style?: React.CSSProperties;
}) {
  return (
    <FlipButton
      type="button"
      aria-pressed={on}
      aria-label={
        on
          ? `${name}: showing the line art you color. Tap to see it in sunlight.`
          : `${name}: showing it in sunlight. Tap to see the line art you color.`
      }
      onClick={onToggle}
      style={style}
    >
      <span aria-hidden="true">
        {on ? 'LINE ART YOU COLOR' : 'IN SUNLIGHT'}
        {' ↺'}
      </span>
    </FlipButton>
  );
}
