'use client';

import styled from 'styled-components';
import { mq } from '@/styles/theme';

/**
 * The canvas holds two distinct designs per page: a 1360pt desktop board (which
 * the 768pt tablet board reflows from) and a 390pt mobile board with its own
 * layout language. Both trees render; CSS picks one, so there is no hydration
 * flash and no "narrowed desktop" on a phone.
 */
export const DesktopView = styled.div`
  display: block;
  ${mq.mobile} {
    display: none;
  }
`;

export const MobileView = styled.div`
  display: none;
  ${mq.mobile} {
    display: block;
  }
`;
