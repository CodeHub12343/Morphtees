import type { Metadata, Viewport } from 'next';
import StyledRegistry from '@/lib/registry';

export const metadata: Metadata = {
  title: 'MorphTees — Solar-Active Color Art T-Shirts',
  description:
    'Color the line art with permanent fabric markers. Step into sunlight and the pre-printed solar background around your artwork comes alive. By Creative Design Networks.',
  applicationName: 'MorphTees',
  openGraph: {
    title: 'MorphTees — Solar Active Color Art Tees',
    description:
      'Color the line art with permanent fabric markers. Step into sunlight and the pre-printed solar background around your artwork comes alive.',
    siteName: 'MorphTees',
    images: [{ url: '/brand/logo-full.webp', width: 1490, height: 1003 }],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0B0A1F',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <StyledRegistry>{children}</StyledRegistry>
      </body>
    </html>
  );
}
