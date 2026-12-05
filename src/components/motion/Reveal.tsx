'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * Scroll motion for the whole site, driven from one place.
 *
 * Rather than wrapping every block on eighteen screens, one observer watches
 * for `[data-reveal]` and tags the sections of each board as it finds them.
 * The animation itself lives in GlobalStyles, so a section costs one attribute
 * and no JavaScript of its own.
 *
 * Two rules keep it from being annoying:
 *   - anything already on screen at first paint reveals immediately, in a short
 *     cascade, so the top of a page is never blank waiting for a scroll;
 *   - a block reveals once and stays revealed. Content that fades out again as
 *     you scroll back is a toy, not a design.
 */

/** Containers whose direct children are the blocks of a board. */
const AUTO_SELECTORS = ['.sheet > section', '[data-reveal-children] > *'];

const REVEALED = 'is-in';

function tag(root: ParentNode) {
  for (const selector of AUTO_SELECTORS) {
    root.querySelectorAll<HTMLElement>(selector).forEach((el) => {
      if (!el.hasAttribute('data-reveal')) el.setAttribute('data-reveal', '');
    });
  }
}

/**
 * Runs once the page has stopped changing shape.
 *
 * Measuring before that is the classic way to get scroll motion wrong: while
 * images, fonts and styles are still arriving the document is short, so every
 * block on it momentarily looks like it is on screen and the whole page fires
 * its entrance at once, off screen, before the reader has moved. Waiting for
 * `load` costs a few hundred milliseconds and makes the geometry true.
 */
function whenSettled(run: () => void) {
  if (typeof window === 'undefined') return () => {};

  if (document.readyState === 'complete') {
    const frame = requestAnimationFrame(run);
    return () => cancelAnimationFrame(frame);
  }

  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    run();
  };

  window.addEventListener('load', go, { once: true });
  // a stalled image must not hold the whole page still
  const fallback = window.setTimeout(go, 1600);

  return () => {
    window.removeEventListener('load', go);
    window.clearTimeout(fallback);
  };
}

export function MotionRoot() {
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const revealAll = () =>
      document
        .querySelectorAll<HTMLElement>('[data-reveal]')
        .forEach((el) => el.classList.add(REVEALED));

    if (reduced.matches) {
      tag(document);
      revealAll();
      return;
    }

    /*
     * Deliberately a measurement on scroll rather than an IntersectionObserver.
     *
     * An observer is the tidier tool, but it is registered once against the
     * geometry of the moment, and these boards change height under it as art
     * loads and as filters and tabs swap content — which left blocks observed
     * against stale positions and never revealed. Content that stays invisible
     * is the worst outcome this feature can have, so the check is re-run from
     * the live layout instead. It reads a handful of rects per frame at most,
     * and only for blocks that have not yet been revealed.
     */
    let first = true;

    const check = () => {
      tag(document);

      const vh = window.innerHeight;
      const pending = document.querySelectorAll<HTMLElement>(`[data-reveal]:not(.${REVEALED})`);
      let cascade = 0;

      pending.forEach((el) => {
        const box = el.getBoundingClientRect();

        // not laid out yet (hidden tree, or art still arriving): leave it
        if (box.height === 0) return;

        /*
         * Reveal once the top edge has risen into view — and note there is no
         * lower bound. A block you have already scrolled past must count as
         * revealed, or a fast scroll (or a jump to an anchor) leaves it
         * invisible behind you forever.
         */
        if (box.top > vh * 0.88) return;

        if (first) {
          // the first screenful cascades rather than landing all at once
          el.style.transitionDelay = `${Math.min(cascade, 4) * 70}ms`;
          cascade += 1;
          window.setTimeout(() => {
            el.style.transitionDelay = '';
          }, 1400);
        }

        el.classList.add(REVEALED);
      });

      first = false;
    };

    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        check();
      });
    };

    const stopWaiting = whenSettled(check);

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);

    // boards swap content as you use them (filters, tabs, generated concepts)
    const mutations = new MutationObserver(schedule);
    mutations.observe(document.body, { childList: true, subtree: true });

    // art landing changes the height of a board without any event of its own
    const settling = window.setInterval(schedule, 400);
    const stopSettling = window.setTimeout(() => window.clearInterval(settling), 4000);

    const onPreferenceChange = () => {
      if (reduced.matches) revealAll();
    };
    reduced.addEventListener('change', onPreferenceChange);

    return () => {
      stopWaiting();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.clearInterval(settling);
      window.clearTimeout(stopSettling);
      mutations.disconnect();
      reduced.removeEventListener('change', onPreferenceChange);
    };
  }, []);

  return null;
}

/**
 * Explicit reveal, for a single element that is not a section of a board.
 * `delay` staggers siblings; keep it under about 240ms or the page feels slow.
 */
export function Reveal({
  children,
  delay = 0,
  variant = 'rise',
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  variant?: 'rise' | 'fade' | 'scale';
  className?: string;
}) {
  return (
    <div
      className={className}
      data-reveal=""
      data-reveal-variant={variant}
      style={delay ? ({ transitionDelay: `${delay}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}

/**
 * True once the element has been seen, and only then — the hook behind the
 * sunlight sweep, which has to fire when a tee actually comes into view rather
 * than when its page loads.
 *
 * It also hands back a delay taken from where the element sits across the
 * screen, so a grid of twenty tees does not all flash at once: the light
 * crosses the page from left to right, the way it would through a window.
 */
export function useInView<T extends HTMLElement>(rootMargin = '0px 0px -10% 0px') {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  const [delay, setDelay] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;

    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setSeen(true);
      return;
    }

    let retried = false;
    let timer = 0;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;

        const box = el.getBoundingClientRect();
        const settled = box.height > 0 && box.top < window.innerHeight && box.bottom > 0;

        if (!settled && !retried) {
          retried = true;
          observer.unobserve(el);
          timer = window.setTimeout(() => observer.observe(el), 400);
          return;
        }

        const across = window.innerWidth ? box.left / window.innerWidth : 0;
        setDelay(Math.round(Math.min(Math.max(across, 0), 1) * 320));
        setSeen(true);
        observer.disconnect();
      },
      { rootMargin, threshold: 0.25 },
    );

    const stopWaiting = whenSettled(() => observer.observe(el));

    return () => {
      stopWaiting();
      window.clearTimeout(timer);
      observer.disconnect();
    };
  }, [rootMargin, seen]);

  return { ref, seen, delay };
}
