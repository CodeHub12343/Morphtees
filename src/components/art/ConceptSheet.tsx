'use client';

import styled from 'styled-components';
import { TeePhoto } from '@/components/art/TeePhoto';

/**
 * The two-up sheet for one design: the tee indoors next to the same tee in
 * sunlight, with the printing rule spelled out along the bottom. Both tees are
 * the live mock-up, so the sheet can never drift from what the product pages show.
 */

const Figure = styled.figure`
  margin: 0;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};

  figcaption {
    padding: 12px 16px 14px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Pair = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  padding: 22px 18px 18px;
  background: #f6f5fb;
`;

const Cell = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 9px;
  text-align: center;
`;

const Badge = styled.span<{ $sun?: boolean }>`
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.6px;
  color: #ffffff;
  background: ${({ $sun }) => ($sun ? '#7C3AED' : '#1A1730')};
`;

const Caption = styled.span`
  font-size: 12px;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.muted};
`;

const Rule = styled.p`
  margin: 0;
  padding: 11px 16px;
  background: #1a1730;
  color: #d9d4f0;
  font-size: 12px;
  line-height: 1.45;
  text-align: center;
`;

export function ConceptSheet({ slug, name }: { slug: string; name: string }) {
  return (
    <Figure>
      <Pair>
        <Cell>
          <TeePhoto slug={slug} name={name} v="lineart" width={226} />
          <Badge>INDOOR VIEW</Badge>
          <Caption>Line art ready to color with permanent markers</Caption>
        </Cell>
        <Cell>
          <TeePhoto slug={slug} name={name} v="sun" width={226} />
          <Badge $sun>IN SUNLIGHT</Badge>
          <Caption>Solar ink activates the background only</Caption>
        </Cell>
      </Pair>
      <Rule>
        Solar ink is pre-printed around the line art and never inside it · printed in one front chest
        panel, not the whole shirt
      </Rule>
      <figcaption>
        Indoors and in daylight, same tee. Illustrative render of the printed design.
      </figcaption>
    </Figure>
  );
}
