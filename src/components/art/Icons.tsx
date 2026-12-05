'use client';

export function SunIcon({ size = 18, stroke = 'currentColor' }: { size?: number; stroke?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g fill="none" stroke={stroke} strokeWidth={2} strokeLinecap="round">
        <circle cx={12} cy={12} r={4.5} />
        <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19" />
      </g>
    </svg>
  );
}

export function SparkleIcon({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" focusable="false">
      <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l2.2 5.1L19.5 10l-5.3 1.9L12 17l-2.2-5.1L4.5 10l5.3-1.9z" />
        <path d="M18.5 15.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" />
      </g>
    </svg>
  );
}

/** The three stacked arcs used as a "sunlight" motif on the mobile bento. */
export function ArcsIcon() {
  return (
    <svg viewBox="0 0 120 40" width="100%" height={34} aria-hidden="true" focusable="false">
      <g fill="none" strokeLinecap="round" strokeWidth={5}>
        <path d="M8 32 q22 -26 44 0" stroke="#FDBA74" />
        <path d="M38 32 q22 -26 44 0" stroke="#F0ABFC" />
        <path d="M68 32 q22 -26 44 0" stroke="#7DD3FC" />
      </g>
    </svg>
  );
}

/** Simplified concept sketch used in AI-portal previews. */
export function ConceptSketch({ stroke = 3.5 }: { stroke?: number }) {
  return (
    <svg viewBox="0 0 120 150" width="100%" height="100%" aria-hidden="true" focusable="false">
      <g fill="none" stroke="#1A1730" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={60} cy={58} r={24} />
        <path d="M34 98 q26 -20 52 0 q-26 24 -52 0 z" />
        <path d="M94 30 l4 8 l8 4 l-8 4 l-4 8 l-4 -8 l-8 -4 l8 -4 z" />
      </g>
    </svg>
  );
}

export const MARKER_SWATCHES = [
  '#EF4444',
  '#F97316',
  '#FACC15',
  '#22C55E',
  '#06B6D4',
  '#3B82F6',
  '#8B5CF6',
  '#EC4899',
];
