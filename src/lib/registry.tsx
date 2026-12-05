'use client';

import { useState } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import { ServerStyleSheet, StyleSheetManager, ThemeProvider } from 'styled-components';
import { theme } from '@/styles/theme';
import { GlobalStyles } from '@/styles/GlobalStyles';
import { MotionRoot } from '@/components/motion/Reveal';

/**
 * styled-components v6 + App Router: collect the rules rendered on the server
 * and inject them into the streamed HTML so the first paint is already styled.
 */
export default function StyledRegistry({ children }: { children: React.ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  const tree = (
    <ThemeProvider theme={theme}>
      <GlobalStyles />
      <MotionRoot />
      {children}
    </ThemeProvider>
  );

  if (typeof window !== 'undefined') return tree;

  return <StyleSheetManager sheet={sheet.instance}>{tree}</StyleSheetManager>;
}
