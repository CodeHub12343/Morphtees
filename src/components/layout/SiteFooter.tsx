'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { Logo } from '@/components/brand/Logo';
import { footerColumns, KICKSTARTER_URL, preorderNote, routes, tagline } from '@/data/site';

/**
 * The desktop footer. It used to be four flat lists of blue text; it now opens
 * with the one thing a reader at the bottom of a page is ready to do, keeps the
 * columns but makes them legible, and ends on the line that matters most —
 * nothing is charged until we have confirmed the order by email.
 */

const Foot = styled.footer`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.lavender};
  padding: 56px var(--gutter) 34px;

  ${mq.tablet} {
    padding: 40px 28px 28px;
  }
`;

/* ------------------------------------------------------------ the invite */

const Invite = styled.div`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  margin: 0 0 44px;
  padding: 34px 38px;
  border-radius: ${({ theme }) => theme.radii.xxl};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: ${({ theme }) => theme.colors.deepPanel};

  /* the same light the product works by: sun in one corner, violet in the other */
  &::before,
  &::after {
    content: '';
    position: absolute;
    pointer-events: none;
    width: 340px;
    height: 340px;
    border-radius: 50%;
  }

  &::before {
    top: -220px;
    right: -60px;
    background: radial-gradient(circle, rgba(255, 196, 37, 0.3), transparent 68%);
  }

  &::after {
    bottom: -250px;
    left: 10%;
    background: radial-gradient(circle, rgba(124, 58, 237, 0.34), transparent 70%);
  }

  ${mq.tablet} {
    padding: 26px 24px;
    margin-bottom: 34px;
  }
`;

const InviteCopy = styled.div`
  position: relative;
  z-index: 1;
  flex: 1 1 340px;
  min-width: 0;

  h2 {
    margin: 0;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 27px;
    line-height: 1.1;
    letter-spacing: -0.5px;
    color: ${({ theme }) => theme.colors.white};
  }

  p {
    margin: 8px 0 0;
    max-width: 46ch;
    font-size: 15px;
    line-height: 1.6;
  }
`;

const InviteCtas = styled.div`
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;

  a {
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    padding: 0 24px;
    border-radius: ${({ theme }) => theme.radii.pill};
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
  }

  a:first-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
    box-shadow: 0 10px 28px rgba(255, 196, 37, 0.24);
  }

  a:last-child {
    border: 1px solid #4a4478;
    color: ${({ theme }) => theme.colors.white};
  }

  a:hover {
    text-decoration: none;
  }
`;

/* -------------------------------------------------------------- the body */

const Main = styled.div`
  display: grid;
  grid-template-columns: minmax(260px, 1fr) 2.2fr;
  gap: 48px;

  ${mq.tablet} {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

const About = styled.div`
  min-width: 0;
`;

const Brand = styled(Link)`
  display: inline-flex;
  align-items: center;
  margin-bottom: 14px;
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const Blurb = styled.p`
  margin: 0;
  max-width: 34ch;
  font-size: 14px;
  line-height: 1.7;
`;

const Ages = styled.div`
  margin-top: 20px;
`;

const Cols = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 28px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 26px;
  }
`;

const Column = styled.div`
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
`;

const ColTitle = styled.strong`
  margin-bottom: 6px;
  color: ${({ theme }) => theme.colors.white};
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
`;

const FootLink = styled(Link)`
  position: relative;
  display: inline-flex;
  align-items: center;
  min-height: 32px;
  font-size: 14.5px;
  color: ${({ theme }) => theme.colors.lavender};
  text-decoration: none;
  transition: color 0.16s ease;

  &::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 5px;
    height: 1px;
    background: ${({ theme }) => theme.colors.solar};
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 0.18s ease;
  }

  &:hover,
  &:focus-visible {
    color: ${({ theme }) => theme.colors.white};
    text-decoration: none;
  }

  &:hover::after,
  &:focus-visible::after {
    transform: scaleX(1);
  }
`;

/* -------------------------------------------------------------- the rule */

const Bottom = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 24px;
  margin-top: 40px;
  padding-top: 22px;
  border-top: 1px solid ${({ theme }) => theme.colors.darkBorder};
  font-size: 13px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

const Note = styled.p`
  margin: 0;
  flex: 1 1 420px;
  min-width: 0;
`;

const TopButton = styled.button`
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: rgba(255, 255, 255, 0.05);
  color: ${({ theme }) => theme.colors.white};
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.1);
  }
`;

export function BackToTop({ className }: { className?: string }) {
  return (
    <TopButton
      type="button"
      className={className}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
    >
      <span aria-hidden="true">↑</span> Back to top
    </TopButton>
  );
}

/** The last column is not in the data file: it is the Kickstarter path itself. */
const preorderColumn = {
  title: 'Kickstarter',
  links: [
    { label: 'Back us on Kickstarter', href: KICKSTARTER_URL },
    { label: 'Compare the five styles', href: routes.compare },
    { label: 'Sizing and care', href: routes.support },
  ],
};

export function SiteFooter() {
  return (
    <Foot>
      <Invite>
        <InviteCopy>
          <h2>Ready to color one?</h2>
          <p>
            Twenty designs are ready now, or describe your own and we will draw the line art for
            you.
          </p>
        </InviteCopy>
        <InviteCtas>
          <Link href={routes.shop}>Shop 20 designs</Link>
          <Link href={routes.portal}>Create with AI</Link>
        </InviteCtas>
      </Invite>

      <Main>
        <About>
          <Brand href={routes.home} aria-label="MorphTees home">
            <Logo crop="wordmark" height={40} alt="" />
          </Brand>
          <Blurb>{tagline}</Blurb>
          <Ages>
            <Logo crop="ages" height={38} />
          </Ages>
        </About>

        <Cols>
          {[...footerColumns, preorderColumn].map((col) => (
            <Column key={col.title}>
              <ColTitle>{col.title}</ColTitle>
              {col.links.map((l) => (
                <FootLink key={l.label} href={l.href}>
                  {l.label}
                </FootLink>
              ))}
            </Column>
          ))}
        </Cols>
      </Main>

      <Bottom>
        <Note>
          © Creative Design Networks · MorphTees. Prices shown are proposed retail. {preorderNote}
        </Note>
        <BackToTop />
      </Bottom>
    </Foot>
  );
}
