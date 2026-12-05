// MorphTees design tokens — ported 1:1 from the design canvas artboards.
export const theme = {
  colors: {
    // Dark surfaces
    navy: '#0B0A1F',
    deepPanel: '#15123A',
    violetPanel: '#160F3B',
    darkBorder: '#2C2755',

    // Brand
    magenta: '#FF2D95',
    blue: '#2E7BFF',
    violet: '#7C3AED',
    violetDeep: '#5B21B6',
    solar: '#FFC425',
    cyan: '#22D3EE',

    // Text
    ink: '#1A1730',
    muted: '#5C5775',
    dim: '#7A739E',
    onDark: '#EDEBFA',
    lavender: '#C9C4E6',
    lavenderDim: '#A9A2D0',

    // Light surfaces and borders
    white: '#FFFFFF',
    surface: '#F6F5FB',
    surfaceAlt: '#EFEDF7',
    border: '#E7E4F2',
    borderStrong: '#D6D2EC',

    // Tints used by cards, chips and badges
    tintPink: '#FFE9F4',
    tintBlue: '#E7F0FF',
    tintViolet: '#EDE7FF',
    tintSolar: '#FFF4D6',
    tintMint: '#E4FBF6',
    tintCream: '#FFF9E8',
  },
  fonts: {
    heading: "'Space Grotesk', 'Segoe UI', system-ui, sans-serif",
    body: "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif",
  },
  radii: {
    sm: '10px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    xxl: '28px',
    sheet: '30px',
    pill: '999px',
  },
  shadows: {
    card: '0 1px 2px rgba(16,12,48,0.04)',
    raised: '0 10px 30px rgba(16,12,48,0.10)',
    float: '0 18px 46px rgba(11,10,31,0.22)',
    glow: '0 0 0 1px rgba(255,45,149,0.25), 0 12px 32px rgba(255,45,149,0.25)',
  },
  layout: {
    maxWidth: '1264px',
    gutterDesktop: '48px',
    gutterTablet: '28px',
    gutterMobile: '18px',
    touch: '44px',
  },
  bp: {
    // Mobile boards are 390pt, tablet boards 768pt, desktop boards 1360pt.
    mobile: '560px',
    tablet: '960px',
  },
} as const;

export type AppTheme = typeof theme;

// Media query helpers: mobile-down and tablet-down, matching the canvas breakpoints.
export const mq = {
  mobile: `@media (max-width: ${theme.bp.mobile})`,
  tablet: `@media (max-width: ${theme.bp.tablet})`,
  desktopUp: `@media (min-width: 961px)`,
  tabletUp: `@media (min-width: 561px)`,
};
