'use client';

import styled from 'styled-components';

/**
 * The two-up sheet for one design: the tee indoors next to the same tee in
 * sunlight, with the printing rule spelled out along the bottom. It is rendered
 * from the artwork itself, so what it shows is what the design does.
 */

const Figure = styled.figure`
  margin: 0;
  border-radius: 20px;
  overflow: hidden;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};

  img {
    display: block;
    width: 100%;
    height: auto;
  }

  figcaption {
    padding: 12px 16px 14px;
    font-size: 13px;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

export function ConceptSheet({ slug, name }: { slug: string; name: string }) {
  return (
    <Figure>
      <img
        src={`/designs/${slug}/concept.webp`}
        alt={`${name}: the tee indoors with line art ready to color, and the same tee in sunlight with the solar background active around the artwork`}
        loading="lazy"
        decoding="async"
      />
      <figcaption>
        Indoors and in daylight, same tee. Illustrative render of the printed design.
      </figcaption>
    </Figure>
  );
}
