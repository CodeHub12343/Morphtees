'use client';

import styled from 'styled-components';

/**
 * The brand photography and explainer art supplied by Creative Design Networks,
 * cut into single-idea pieces by `design-pipeline/crops.py`.
 *
 * Each piece keeps its real pixel size here so the browser reserves the right
 * box before the file lands — on a phone that is the difference between a page
 * that settles and one that jumps while you read it.
 */

export type BrandPiece =
  | 'wearing'
  | 'three-views'
  | 'marker-set'
  | 'promises'
  | 'pair-lion'
  | 'pair-astro'
  | 'pair-dragon'
  | 'steps'
  | 'facts';

const SIZE: Record<BrandPiece, [number, number]> = {
  wearing: [435, 900],
  'three-views': [845, 432],
  'marker-set': [316, 432],
  promises: [1164, 108],
  'pair-lion': [1406, 618],
  'pair-astro': [1500, 580],
  'pair-dragon': [1500, 580],
  steps: [775, 193],
  facts: [714, 231],
};

const ALT: Record<BrandPiece, string> = {
  wearing: 'A boy outdoors wearing a MorphTees astronaut design, its background lit by the sun',
  'three-views':
    'The same astronaut tee three ways: line art only, with the solar background active, and fully colored',
  'marker-set': 'The MorphTees permanent marker set — twelve colors',
  promises:
    'Solar active ink · color the line art with permanent markers · vibrant outdoor colors · fun for all ages · safe and non-toxic',
  'pair-lion': 'A colored lion design indoors, and the same tee in sunlight with the background lit',
  'pair-astro':
    'An astronaut design indoors with the background plain, and in sunlight with the background lit',
  'pair-dragon':
    'A dragon design indoors as uncolored line art, and in sunlight with the background lit',
  steps: 'Three steps: pre-printed line art, color inside the lines, go outside and watch',
  facts:
    'Solar activated background · use permanent markers · washable and durable · kid-safe non-toxic · multiple themes available',
};

const Img = styled.img<{ $radius: number }>`
  display: block;
  width: 100%;
  height: auto;
  border-radius: ${({ $radius }) => $radius}px;
`;

export function BrandImage({
  piece,
  radius = 18,
  priority = false,
  className,
  alt,
}: {
  piece: BrandPiece;
  radius?: number;
  priority?: boolean;
  className?: string;
  /** Pass '' when an adjacent caption already carries the same words. */
  alt?: string;
}) {
  const [w, h] = SIZE[piece];
  const label = alt ?? ALT[piece];

  return (
    <Img
      className={className}
      src={`/brand/${piece}.webp`}
      alt={label}
      width={w}
      height={h}
      $radius={radius}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      aria-hidden={label === '' ? 'true' : undefined}
    />
  );
}
