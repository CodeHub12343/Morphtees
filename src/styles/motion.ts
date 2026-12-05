import { css, keyframes } from 'styled-components';

/**
 * The motion system.
 *
 * MorphTees has one idea — light arrives, the shirt changes, the light leaves —
 * and the whole site moves to that idea. Things enter the way the background
 * wakes up: a slow, confident rise with the easing of something settling, never
 * a bounce. Sunlight sweeps. Nothing loops, because nothing about the product
 * loops; it reacts, then rests.
 *
 * Every value here is a token. Reach for these rather than inventing a duration
 * at the call site, so the whole page keeps one tempo.
 */

export const ease = {
  /** The house curve: fast out of the gate, long gentle settle. */
  out: 'cubic-bezier(0.22, 1, 0.36, 1)',
  /** For things that move both ways — toggles, drawers. */
  inOut: 'cubic-bezier(0.65, 0, 0.35, 1)',
  /** A small overshoot, for a control that answers a tap. */
  pop: 'cubic-bezier(0.34, 1.4, 0.64, 1)',
  /** Light: no acceleration at either end, like a cloud passing. */
  light: 'cubic-bezier(0.4, 0, 0.2, 1)',
} as const;

export const dur = {
  tap: '120ms',
  quick: '190ms',
  base: '280ms',
  slow: '460ms',
  reveal: '640ms',
  sweep: '1100ms',
} as const;

/** Wrap anything that should simply not happen for a reduced-motion reader. */
export const motionSafe = (styles: ReturnType<typeof css> | string) => css`
  @media (prefers-reduced-motion: no-preference) {
    ${styles}
  }
`;

/* ------------------------------------------------------------- keyframes */

/** The entrance everything shares: up into place, never sideways. */
export const rise = keyframes`
  from { opacity: 0; transform: translate3d(0, 22px, 0); }
  to   { opacity: 1; transform: none; }
`;

export const fade = keyframes`
  from { opacity: 0; }
  to   { opacity: 1; }
`;

/** For a panel that arrives from above — menus, dropdowns. */
export const drop = keyframes`
  from { opacity: 0; transform: translate3d(0, -14px, 0); }
  to   { opacity: 1; transform: none; }
`;

/** A card or badge answering a tap. */
export const pop = keyframes`
  0%   { transform: scale(0.94); opacity: 0; }
  100% { transform: scale(1); opacity: 1; }
`;

/**
 * The signature: a band of daylight crossing the shirt, once, the first time
 * you see it. The shape is a narrow diagonal highlight, the way sun comes
 * through a window rather than a studio flash.
 */
export const sunSweep = keyframes`
  0%   { opacity: 0; transform: translate3d(-130%, 0, 0) rotate(8deg); }
  18%  { opacity: 1; }
  82%  { opacity: 1; }
  100% { opacity: 0; transform: translate3d(130%, 0, 0) rotate(8deg); }
`;

/** The stage lighting up around a tee when it is switched into the sun. */
export const bloom = keyframes`
  0%   { opacity: 0; transform: scale(0.55); }
  45%  { opacity: 0.85; }
  100% { opacity: 0; transform: scale(1.5); }
`;

/** A sun mark warming up. Runs once per switch, never on a loop. */
export const flare = keyframes`
  0%   { transform: scale(1); }
  40%  { transform: scale(1.18); }
  100% { transform: scale(1); }
`;

/** Placeholder art while a concept is generating. */
export const shimmer = keyframes`
  0%   { background-position: -220% 0; }
  100% { background-position: 220% 0; }
`;

/* ------------------------------------------------------------- mixins */

/** The standard hover for anything you can press. */
export const pressable = css`
  transition: transform ${dur.tap} ${ease.out}, filter ${dur.tap} ${ease.out},
    box-shadow ${dur.base} ${ease.out};

  @media (hover: hover) {
    &:hover {
      transform: translateY(-1px);
      filter: brightness(1.05);
    }
  }

  &:active {
    transform: translateY(1px) scale(0.985);
  }
`;

/** The standard hover for a card you can open. */
export const liftable = css`
  transition: transform ${dur.base} ${ease.out}, box-shadow ${dur.base} ${ease.out},
    border-color ${dur.base} ${ease.out};

  @media (hover: hover) {
    &:hover {
      transform: translateY(-4px);
      box-shadow: 0 18px 40px rgba(16, 12, 48, 0.14);
    }
  }
`;
