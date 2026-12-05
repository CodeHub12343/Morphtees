'use client';

import { createGlobalStyle } from 'styled-components';
import { mq } from '@/styles/theme';
import { dur, ease } from '@/styles/motion';

export const GlobalStyles = createGlobalStyle`
  /*
   * The canvas boards are 1360px wide with 48px gutters. On a wider screen the
   * gutter grows instead of the content, so the page stays a centred container
   * of theme.layout.maxWidth while backgrounds keep running edge to edge.
   */
  :root {
    --gutter: max(48px, calc((100% - ${({ theme }) => theme.layout.maxWidth}) / 2));
  }
  ${mq.tablet} {
    :root { --gutter: 28px; }
  }
  ${mq.mobile} {
    :root { --gutter: 18px; }
  }

  *, *::before, *::after { box-sizing: border-box; }

  html, body { padding: 0; margin: 0; }

  html { -webkit-text-size-adjust: 100%; }

  body {
    font-family: ${({ theme }) => theme.fonts.body};
    background: ${({ theme }) => theme.colors.white};
    color: ${({ theme }) => theme.colors.ink};
    font-size: 16px;
    line-height: 1.55;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  h1, h2, h3, h4, h5 {
    font-family: ${({ theme }) => theme.fonts.heading};
    margin: 0;
    line-height: 1.12;
    letter-spacing: -0.5px;
    font-weight: 700;
  }

  p { margin: 0; }
  ul, ol { margin: 0; padding: 0; list-style: none; }

  a {
    color: ${({ theme }) => theme.colors.violetDeep};
    text-decoration: none;
  }
  a:hover { text-decoration: underline; }

  button, input, select, textarea {
    font: inherit;
    color: inherit;
  }

  button { cursor: pointer; }

  img, svg { display: block; max-width: 100%; }

  /* Every interactive target keeps a visible focus ring (accessibility rule from the brief). */
  :focus-visible {
    outline: 3px solid ${({ theme }) => theme.colors.blue};
    outline-offset: 2px;
    border-radius: 4px;
  }

  table { border-collapse: collapse; width: 100%; }

  /* Snap rails on mobile hide their scrollbar but stay scrollable and keyboard reachable. */
  .rail::-webkit-scrollbar { height: 0; }

  /*
   * Scroll reveal, element by element. A block (a Section, Band or board
   * section) is only the trigger — it does not move itself. When it is reached,
   * its direct children rise into place in a quick stagger, so a screen
   * assembles in detail rather than sliding in as one slab. Transform and
   * opacity only, so this stays on the compositor and never costs a layout.
   */
  [data-reveal] > * {
    opacity: 0;
    transform: translate3d(0, 16px, 0);
    transition:
      opacity ${dur.base} ${ease.out},
      transform ${dur.base} ${ease.out};
    will-change: opacity, transform;
  }

  [data-reveal].is-in > * {
    opacity: 1;
    transform: none;
    will-change: auto;
  }

  /* The stagger: each child follows the one above it by a beat. */
  [data-reveal].is-in > *:nth-child(1) { transition-delay: 0ms; }
  [data-reveal].is-in > *:nth-child(2) { transition-delay: 65ms; }
  [data-reveal].is-in > *:nth-child(3) { transition-delay: 130ms; }
  [data-reveal].is-in > *:nth-child(4) { transition-delay: 195ms; }
  [data-reveal].is-in > *:nth-child(5) { transition-delay: 260ms; }
  [data-reveal].is-in > *:nth-child(6) { transition-delay: 325ms; }
  [data-reveal].is-in > *:nth-child(n+7) { transition-delay: 390ms; }

  /* Without scripting the class never arrives, so show everything. */
  .no-js [data-reveal] > * { opacity: 1; transform: none; }

  /*
   * The page itself arrives. Opacity only: a transform here would become the
   * containing block for the fixed menu overlay and pin it to the page.
   */
  @keyframes page-in {
    from { opacity: 0; }
    to   { opacity: 1; }
  }

  .page-in {
    animation: page-in ${dur.base} ${ease.light} both;
  }

  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.001ms !important;
      transition-duration: 0.001ms !important;
      scroll-behavior: auto !important;
    }

    [data-reveal] > * {
      opacity: 1;
      transform: none;
    }
  }

  @media (prefers-reduced-motion: no-preference) {
    html { scroll-behavior: smooth; }
  }
`;
