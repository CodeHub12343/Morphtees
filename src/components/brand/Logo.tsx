'use client';

import styled from 'styled-components';

/**
 * The MorphTees product logo, cut off its black card in `design-pipeline/logo.py`.
 *
 * Each crop ships twice: the glow version keeps the neon halo and belongs on the
 * navy surfaces, the `-light` version is the silhouette alone, because a glow
 * fading into black reads as a smudge on white.
 */

type Crop = 'full' | 'lockup' | 'wordmark' | 'mark' | 'ages';

/** Native pixel sizes of the exported crops, used to reserve the right box. */
const RATIO: Record<Crop, number> = {
  full: 1490 / 1003,
  lockup: 1490 / 737,
  wordmark: 1490 / 348,
  mark: 830 / 368,
  ages: 983 / 297,
};

const ALT: Record<Crop, string> = {
  full: 'MorphTees — Solar Active Color Art Tees',
  lockup: 'MorphTees — Solar Active Color Art Tees',
  wordmark: 'MorphTees',
  mark: 'MorphTees',
  ages: 'Fun for all ages',
};

const Img = styled.img<{ $h: number }>`
  display: block;
  height: ${({ $h }) => $h}px;
  width: auto;
`;

export function Logo({
  crop = 'wordmark',
  height = 34,
  on = 'dark',
  alt,
  priority = false,
}: {
  crop?: Crop;
  height?: number;
  /** The surface behind it: 'dark' takes the glow, 'light' the silhouette. */
  on?: 'dark' | 'light';
  /** Pass '' when a neighbouring text label already names the brand. */
  alt?: string;
  priority?: boolean;
}) {
  const src = `/brand/logo-${crop}${on === 'light' ? '-light' : ''}.webp`;
  const label = alt ?? ALT[crop];

  return (
    <Img
      src={src}
      alt={label}
      $h={height}
      width={Math.round(height * RATIO[crop])}
      height={height}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      aria-hidden={label === '' ? 'true' : undefined}
    />
  );
}
