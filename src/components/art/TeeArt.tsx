'use client';

/**
 * The shared MorphTees tee illustration.
 *
 * Product rule enforced here, exactly as on the canvas: the solar (photochromic)
 * aura is drawn BEHIND and AROUND the line art and never inside it. Switching
 * `sun` on only changes the aura — the marker-colored strokes never change.
 * For solar-MARKER styles (`reacts="strokes"`) the strokes change instead and no
 * aura is drawn, because those tees carry no printed solar background.
 */

export type LineArt = 'rocket' | 'simple' | 'free' | 'blank';
export type Reacts = 'background' | 'strokes' | 'none';

export const TEE_SILHOUETTE =
  'M66 22 L96 12 Q120 32 144 12 L174 22 L214 58 L188 88 L177 78 L177 244 Q120 254 63 244 L63 78 L52 88 L26 58 Z';

type Props = {
  width?: number;
  /** aria-label; set to '' only when the tee is decorative beside real text. */
  label: string;
  lineArt?: LineArt;
  /** Shirt body fill (white tee by default). */
  shirt?: string;
  /** Aura colours, back to front. */
  auraColors?: [string, string, string];
  /** 0 indoors, ~0.85 in sunlight. */
  auraOpacity?: number;
  /** Line-art stroke colour — the marker colour the customer used. */
  stroke?: string;
  /** Stroke opacity, used by the solar-marker styles where strokes stay pale indoors. */
  strokeOpacity?: number;
  reacts?: Reacts;
  /** true once the customer has colored inside the lines with markers. */
  colored?: boolean;
  /** Marker fills for the line-art shapes when `colored` is true. */
  fills?: { planet: string; rocket: string; star: string };
  /** Draw the front print-panel boundary — the one chest area we print, not the whole shirt. */
  printPanel?: boolean;
  className?: string;
};

const RATIO = 262 / 240;

export function TeeArt({
  width = 240,
  label,
  lineArt = 'rocket',
  shirt = '#FFFFFF',
  auraColors = ['#7C3AED', '#22D3EE', '#FF2D95'],
  auraOpacity = 0,
  stroke = '#1A1730',
  strokeOpacity = 1,
  reacts = 'background',
  colored = false,
  fills = { planet: '#FDBA74', rocket: '#FCA5A5', star: '#FDE68A' },
  printPanel = false,
  className,
}: Props) {
  const showAura = reacts === 'background' && auraOpacity > 0;
  const [a, b, c] = auraColors;

  return (
    <svg
      viewBox="0 0 240 262"
      width={width}
      height={Math.round(width * RATIO)}
      className={className}
      role="img"
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <path d={TEE_SILHOUETTE} fill={shirt} stroke="#D6D2EC" strokeWidth={2} />

      {/* Solar background: around the art, never inside it. */}
      {showAura && (
        <g>
          <circle cx={120} cy={138} r={62} fill={a} opacity={auraOpacity} />
          <circle cx={96} cy={112} r={40} fill={b} opacity={auraOpacity} />
          <circle cx={150} cy={166} r={42} fill={c} opacity={auraOpacity} />
        </g>
      )}

      {lineArt !== 'blank' && (
        <g
          fill="none"
          stroke={stroke}
          strokeWidth={lineArt === 'free' ? 6 : 3}
          strokeOpacity={strokeOpacity}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {lineArt === 'free' ? (
            <>
              <path d="M78 110 q22 -30 44 0 q22 30 44 0" />
              <path d="M82 148 h78" />
              <path d="M92 182 q28 24 56 0" />
              <circle cx={120} cy={212} r={10} />
            </>
          ) : lineArt === 'rocket' ? (
            <>
              <circle cx={104} cy={118} r={21} fill={colored ? fills.planet : 'none'} />
              <ellipse cx={104} cy={118} rx={33} ry={11} transform="rotate(-22 104 118)" />
              <path d="M128 182 q16 -34 38 -44 q4 24 -10 50 z" fill={colored ? fills.rocket : 'none'} />
              <path d="M128 182 l-14 10 l16 6" />
              <path
                d="M74 166 l6 12 l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 l12 -6 z"
                fill={colored ? fills.star : 'none'}
              />
              <path
                d="M160 96 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 z"
                fill={colored ? fills.star : 'none'}
              />
            </>
          ) : (
            <>
              <circle cx={112} cy={128} r={26} fill={colored ? fills.planet : 'none'} />
              <path d="M92 164 q22 -16 44 0" />
              <path
                d="M138 100 l5 10 l10 5 l-10 5 l-5 10 l-5 -10 l-10 -5 l10 -5 z"
                fill={colored ? fills.star : 'none'}
              />
            </>
          )}
        </g>
      )}

      {/* The single chest panel we print — deliberately smaller than the body,
          so it reads as "this area only, not the whole shirt". */}
      {printPanel && (
        <rect
          x={66}
          y={82}
          width={108}
          height={108}
          rx={10}
          fill="none"
          stroke="#7C3AED"
          strokeOpacity={0.6}
          strokeWidth={1.6}
          strokeDasharray="5 4"
        />
      )}
    </svg>
  );
}

/**
 * The flat two-tone tee used in product cards and grids: a tinted pair of
 * blobs behind simple line art, matching the canvas card artwork.
 */
export function TeeThumb({
  width = 160,
  label,
  c1,
  c2,
}: {
  width?: number;
  label: string;
  c1: string;
  c2: string;
}) {
  return (
    <svg
      viewBox="0 0 240 262"
      width={width}
      height={Math.round(width * RATIO)}
      role="img"
      aria-label={label}
      focusable="false"
    >
      <path d={TEE_SILHOUETTE} fill="#FFFFFF" stroke="#D6D2EC" strokeWidth={2} />
      <circle cx={120} cy={140} r={58} fill={c1} opacity={0.85} />
      <circle cx={98} cy={116} r={34} fill={c2} opacity={0.8} />
      <g fill="none" stroke="#1A1730" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={112} cy={128} r={26} />
        <path d="M92 164 q22 -16 44 0" />
        <path d="M138 100 l5 10 l10 5 l-10 5 l-5 10 l-5 -10 l-10 -5 l10 -5 z" />
      </g>
    </svg>
  );
}
