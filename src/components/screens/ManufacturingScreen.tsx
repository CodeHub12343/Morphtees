'use client';

import Link from 'next/link';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Body, Card, Eyebrow, Grid, H2, H3, Note, Pill, PrimaryButton, Sheet, SolarButton } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import {
  MARKETING_COLLABORATOR,
  PARTNER_BENEFITS,
  PARTNER_JOURNEY,
  SPONSORSHIP_BENEFITS,
  SPONSORSHIP_YEARS,
} from '@/lib/manufacturing';
import type { ExclusiveSlot } from '@/lib/manufacturing-store';

/**
 * The public, Kickstarter-ready landing page for the single exclusive global
 * manufacturing & shipping partnership.
 *
 * Marketing-first and deliberately price-free: it sells the one-of-one
 * opportunity and the ten-year sponsorship, then funnels to the application.
 * The retainer figures, repayment schedule and secure checkout live behind the
 * application and in the partner dashboard (later phases), never on this page.
 *
 * `slot` is read on the server: when a partner is active the position is shown
 * as secured and the apply CTA disappears — the portal closes itself.
 */

const Hero = styled.section`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 64px var(--gutter) 72px;

  h1 {
    font-size: 54px;
    line-height: 1.04;
    letter-spacing: -1.6px;
    max-width: 860px;
  }

  a {
    color: #c4b5fd;
  }

  ${mq.tablet} {
    padding: 44px 28px 52px;
    h1 {
      font-size: 40px;
      letter-spacing: -1.1px;
    }
  }
  ${mq.mobile} {
    padding: 36px 18px 40px;
    h1 {
      font-size: 30px;
      letter-spacing: -0.7px;
    }
  }
`;

const StatusRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  margin-bottom: 18px;
`;

const SlotPill = styled.span<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 700;
  font-size: 14px;
  background: ${({ $open }) => ($open ? 'rgba(255, 196, 37, 0.14)' : 'rgba(110, 231, 183, 0.14)')};
  border: 1px solid ${({ $open }) => ($open ? 'rgba(255, 196, 37, 0.45)' : 'rgba(110, 231, 183, 0.5)')};
  color: ${({ $open, theme }) => ($open ? theme.colors.solar : '#6EE7B7')};
`;

const HeroCtas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
`;

const HeroFacts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 26px;
`;

const Fact = styled.span`
  padding: 8px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  font-size: 13px;
  font-weight: 600;
`;

const Wrap = styled.div`
  padding: 56px var(--gutter);
  display: flex;
  flex-direction: column;
  gap: 16px;

  ${mq.mobile} {
    padding: 40px 18px;
  }
`;

const Section = styled.section`
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px 0;
`;

const BenefitList = styled.ul`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 24px;
  margin: 0;

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }

  li {
    position: relative;
    padding-left: 24px;
    font-size: 15px;
    line-height: 1.5;
    color: ${({ theme }) => theme.colors.ink};
  }
  li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 7px;
    width: 10px;
    height: 10px;
    border-radius: 3px;
    background: ${({ theme }) => theme.colors.tintSolar};
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.solar};
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;

  th,
  td {
    text-align: left;
    padding: 12px 14px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
  th {
    color: ${({ theme }) => theme.colors.muted};
    font-weight: 600;
  }
  td:last-child,
  th:last-child {
    text-align: right;
    font-family: ${({ theme }) => theme.fonts.heading};
    white-space: nowrap;
  }
`;

const Steps = styled.ol`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
  counter-reset: step;

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }

  li {
    counter-increment: step;
    position: relative;
    padding: 16px 16px 16px 54px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: ${({ theme }) => theme.radii.md};
    background: ${({ theme }) => theme.colors.surface};
    font-size: 14px;
    line-height: 1.45;
  }
  li::before {
    content: counter(step);
    position: absolute;
    left: 14px;
    top: 14px;
    width: 28px;
    height: 28px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    background: ${({ theme }) => theme.colors.ink};
    color: ${({ theme }) => theme.colors.white};
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 14px;
  }
`;

const Disclaimer = styled.div`
  margin-top: 8px;
  padding: 18px 20px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

/* ================================================================ mobile */
/*
 * The phone board keeps the Kickstarter-landing feel: a navy hero carrying the
 * 1-of-1 slot status, the benefits as a tinted tile grid, the sponsorship
 * deliverables as cards instead of a table, and the journey as a numbered
 * timeline with big ghost numbers — the landing's own language.
 */

const MDark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const MHero = styled.section`
  position: relative;
  margin-top: -73px;
  padding: 94px 18px 32px;
  color: ${({ theme }) => theme.colors.white};
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -150px;
    right: -110px;
    width: 320px;
    height: 320px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 196, 37, 0.5) 0%,
      rgba(255, 45, 149, 0.2) 45%,
      transparent 70%
    );
    pointer-events: none;
  }
  &::after {
    content: '';
    position: absolute;
    left: -90px;
    bottom: -150px;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(124, 58, 237, 0.4) 0%, transparent 68%);
    pointer-events: none;
  }
`;

const MHeroInner = styled.div`
  position: relative;
  z-index: 1;
`;

const MSlotPill = styled.span<{ $open: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 14px;
  padding: 7px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  font-weight: 700;
  font-size: 12.5px;
  background: ${({ $open }) => ($open ? 'rgba(255, 196, 37, 0.14)' : 'rgba(110, 231, 183, 0.14)')};
  border: 1px solid ${({ $open }) => ($open ? 'rgba(255, 196, 37, 0.45)' : 'rgba(110, 231, 183, 0.5)')};
  color: ${({ $open, theme }) => ($open ? theme.colors.solar : '#6EE7B7')};
`;

const MEyebrow = styled.span`
  display: block;
  margin-bottom: 8px;
  color: #c4b5fd;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
`;

const MHeroTitle = styled.h1`
  font-size: clamp(28px, 8.6vw, 38px);
  line-height: 1.05;
  letter-spacing: -0.9px;
  margin-bottom: 10px;

  span {
    color: ${({ theme }) => theme.colors.solar};
  }
`;

const MHeroSub = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.lavender};
`;

const MFacts = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 18px;
`;

const MFact = styled.span`
  padding: 7px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.lavender};
`;

const MHeroCtas = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;

  a {
    min-height: 50px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: ${({ theme }) => theme.radii.pill};
    font-size: 15px;
    font-weight: 700;
    text-decoration: none;
  }
  a:first-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
  }
  a:last-child {
    border: 1px solid rgba(255, 255, 255, 0.24);
    color: ${({ theme }) => theme.colors.white};
  }
  a:only-child {
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
    border: none;
  }
`;

const MJellop = styled.p`
  margin: 20px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: #9a93c4;

  a {
    color: #c4b5fd;
  }
`;

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 38px;
  padding: 26px 18px 0;
`;

const MSectionHead = styled.div`
  margin-bottom: 14px;

  h2 {
    font-size: 23px;
    letter-spacing: -0.5px;
    line-height: 1.12;
  }
  p {
    margin: 8px 0 0;
    font-size: 13.5px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const MStatement = styled.p`
  margin: 0;
  font-size: 14.5px;
  line-height: 1.6;
  color: ${({ theme }) => theme.colors.ink};
`;

const MSecured = styled.div`
  margin-top: 14px;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const MBenefitGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const MBenefit = styled.div<{ $tint: string }>`
  border-radius: 16px;
  padding: 14px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12.5px;
  line-height: 1.4;
  color: ${({ theme }) => theme.colors.ink};

  &::before {
    content: '✓';
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
    background: ${({ theme }) => theme.colors.solar};
    color: ${({ theme }) => theme.colors.ink};
    font-size: 13px;
    font-weight: 800;
  }
`;

const MSponsorList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MSponsorRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 15px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};

  span:first-child {
    font-size: 13px;
    line-height: 1.35;
  }
`;

const MDuration = styled.span`
  flex: 0 0 auto;
  padding: 4px 11px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.tintViolet};
  color: ${({ theme }) => theme.colors.violetDeep};
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 12px;
  white-space: nowrap;
`;

const MSteps = styled.ol`
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const MStep = styled.li`
  position: relative;
  overflow: hidden;
  padding: 14px 15px 14px 56px;
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 13.5px;
  line-height: 1.45;
  color: ${({ theme }) => theme.colors.ink};
`;

const MStepNum = styled.span`
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: ${({ theme }) => theme.colors.violet};
  color: #fff;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
`;

const MDisc = styled.div`
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

/** Soft tints cycled across the benefit tiles. */
const BENEFIT_TINTS = ['#FFF4D6', '#EDE7FF', '#E7F0FF', '#E4FBF6', '#FFE9F4'];

export function ManufacturingScreen({ slot }: { slot: ExclusiveSlot }) {
  const open = !slot.filled;

  return (
    <>
      <DesktopView>
      <SiteHeader active={routes.manufacturing} />

      <Hero>
        <StatusRow>
          <SlotPill $open={open}>
            {open ? '★ 1 of 1 global partnership available' : '✓ Exclusive partnership secured'}
          </SlotPill>
          {slot.reserved && open && <Pill $bg="rgba(255,255,255,0.12)" $color="#E9E4FF">Reservation in progress</Pill>}
        </StatusRow>

        <Eyebrow $color="#C4B5FD">Morph Tees — Exclusive Global Manufacturing &amp; Shipping</Eyebrow>
        <h1>One partner. One global opportunity. Ten years of sponsorship.</h1>
        <Body $size="18px" $color="#C9C4E6" style={{ marginTop: 16, maxWidth: 720 }}>
          Morph Tees is searching for a single exclusive global manufacturing and shipping partner to
          bring our solar-active apparel and interactive coloring products to customers worldwide
          through our upcoming Kickstarter campaign — backed by a {SPONSORSHIP_YEARS}-year sponsorship
          package and a refundable partnership retainer repaid in full under the signed agreement.
        </Body>

        <HeroFacts>
          <Fact>Worldwide manufacturing &amp; fulfillment</Fact>
          <Fact>{SPONSORSHIP_YEARS}-year sponsorship included</Fact>
          <Fact>Refundable retainer, repaid under contract</Fact>
        </HeroFacts>

        <HeroCtas>
          {open ? (
            <>
              <SolarButton as={Link} href={routes.manufacturingApply} style={{ textDecoration: 'none' }}>
                Apply to become the partner
              </SolarButton>
              <PrimaryButton as="a" href="#process" style={{ textDecoration: 'none' }}>
                How it works
              </PrimaryButton>
            </>
          ) : (
            <PrimaryButton as="a" href="#process" style={{ textDecoration: 'none' }}>
              How the partnership works
            </PrimaryButton>
          )}
        </HeroCtas>

        <Body $size="13px" $color="#9A93C4" style={{ marginTop: 22, maxWidth: 640 }}>
          Anticipated marketing collaborator:{' '}
          <Link href="https://www.jellop.com" target="_blank" rel="noopener noreferrer">
            {MARKETING_COLLABORATOR}
          </Link>{' '}
          — a crowdfunding marketing agency specializing in Kickstarter campaigns. This collaboration
          is anticipated, not yet confirmed.
        </Body>
      </Hero>

      <Wrap>
        {/* ----------------------------------------- marketing statement */}
        <Section>
          <H2>One global partner. One exclusive opportunity.</H2>
          <Body $size="16px" style={{ maxWidth: 760 }}>
            Your company secures exclusive manufacturing and global fulfillment rights for the Morph
            Tees Kickstarter campaign, plus a {SPONSORSHIP_YEARS}-year sponsorship package at no
            additional sponsorship cost. Your retainer is refundable and repaid in full under our
            signed agreement following the campaign; if the campaign generates sufficient available
            proceeds, Morph Tees intends to repay it in a single lump sum. Your sponsorship benefits
            continue even after the retainer is fully repaid.
          </Body>
          {!open && slot.partnerName && (
            <Card $pad="18px">
              <Eyebrow>Our exclusive manufacturing partner</Eyebrow>
              <H3 $size="22px" style={{ marginTop: 6 }}>{slot.partnerName}</H3>
              <Note style={{ marginTop: 6 }}>
                The single global manufacturing and shipping partnership has been secured. No further
                applications are being accepted.
              </Note>
            </Card>
          )}
        </Section>

        {/* ----------------------------------------- partner benefits */}
        <Section>
          <div>
            <H2>What the partner receives</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              Everything included for the one exclusive global manufacturing and shipping partner.
            </Body>
          </div>
          <BenefitList>
            {PARTNER_BENEFITS.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </BenefitList>
        </Section>

        {/* ----------------------------------------- sponsorship */}
        <Section>
          <div>
            <H2>Ten-year sponsorship package</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              A decade of sponsorship benefits at no additional sponsorship charge — retained even
              after the retainer is repaid. (Sponsorship does not by itself grant exclusive
              manufacturing rights beyond Kickstarter; that is negotiated separately.)
            </Body>
          </div>
          <Card $pad="8px 8px 4px">
            <Table>
              <thead>
                <tr>
                  <th>Sponsorship benefit</th>
                  <th>Duration</th>
                </tr>
              </thead>
              <tbody>
                {SPONSORSHIP_BENEFITS.map((s) => (
                  <tr key={s.benefit}>
                    <td>{s.benefit}</td>
                    <td>{s.duration}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Section>

        {/* ----------------------------------------- process */}
        <Section id="process">
          <div>
            <H2>How you become the partner</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              Applications are verified and the agreement is signed before any payment. Once the one
              retainer is successfully paid, the portal closes automatically — enforced on the server,
              so no second company can claim the position.
            </Body>
          </div>
          <Steps>
            {PARTNER_JOURNEY.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </Steps>
          {open && (
            <>
              <HeroCtas>
                <SolarButton as={Link} href={routes.manufacturingApply} style={{ textDecoration: 'none' }}>
                  Apply to become the partner
                </SolarButton>
              </HeroCtas>
              <Note>
                Already approved? <Link href={routes.manufacturingAgreement}>Continue to your agreement →</Link>
              </Note>
            </>
          )}
        </Section>

        {/* ----------------------------------------- disclosure */}
        <Disclaimer>
          <Note>
            All partnership terms, sponsorship deliverables, the retainer and its repayment schedule
            are proposed program terms, finalized only in an executed manufacturing agreement after
            legal review. The agreement defines the repayment start date, obligations if the
            Kickstarter campaign is unsuccessful or canceled, the early full-repayment threshold, the
            duration of exclusivity and the manufacturer&apos;s performance obligations.
          </Note>
          <Note>
            This portal is a working prototype and does not yet collect real payments; secure checkout
            and transfers activate only once payment processing is enabled. The manufacturing retainer
            is kept separate from any equity, dividend or other investment offering — Morph Tees is
            not soliciting securities through this portal. The {MARKETING_COLLABORATOR} collaboration
            is anticipated and not confirmed.
          </Note>
          <Note>
            A Creative Design Networks initiative. Morph Tees™ — Wear it. Color it. Transform it.
          </Note>
        </Disclaimer>
      </Wrap>

      <SiteFooter />
      </DesktopView>

      <MobileView>
        <MDark>
          <MobileTop>
            <MHero>
              <MHeroInner>
                <MSlotPill $open={open}>
                  {open ? '★ 1 of 1 partnership available' : '✓ Partnership secured'}
                </MSlotPill>
                {slot.reserved && open && (
                  <Pill $bg="rgba(255,255,255,0.12)" $color="#E9E4FF" style={{ marginLeft: 8 }}>
                    Reservation in progress
                  </Pill>
                )}
                <MEyebrow>Exclusive Global Manufacturing &amp; Shipping</MEyebrow>
                <MHeroTitle>
                  One partner.
                  <br />
                  One global <span>opportunity.</span>
                </MHeroTitle>
                <MHeroSub>
                  A single exclusive global manufacturing and shipping partner for the Morph Tees
                  Kickstarter — backed by a {SPONSORSHIP_YEARS}-year sponsorship and a refundable
                  retainer repaid in full under the signed agreement.
                </MHeroSub>

                <MFacts>
                  <MFact>Worldwide manufacturing</MFact>
                  <MFact>{SPONSORSHIP_YEARS}-year sponsorship</MFact>
                  <MFact>Refundable retainer</MFact>
                </MFacts>

                <MHeroCtas>
                  {open ? (
                    <>
                      <Link href={routes.manufacturingApply}>Apply to become the partner</Link>
                      <a href="#process-m">How it works</a>
                    </>
                  ) : (
                    <a href="#process-m">How the partnership works</a>
                  )}
                </MHeroCtas>

                <MJellop>
                  Anticipated marketing collaborator:{' '}
                  <Link href="https://www.jellop.com" target="_blank" rel="noopener noreferrer">
                    {MARKETING_COLLABORATOR}
                  </Link>{' '}
                  — a Kickstarter marketing agency. Anticipated, not yet confirmed.
                </MJellop>
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            {/* marketing statement */}
            <section>
              <MSectionHead>
                <h2>One global partner. One exclusive opportunity.</h2>
              </MSectionHead>
              <MStatement>
                Your company secures exclusive manufacturing and global fulfillment rights for the
                Kickstarter campaign, plus a {SPONSORSHIP_YEARS}-year sponsorship package at no
                additional sponsorship cost. The retainer is refundable and repaid in full under the
                signed agreement following the campaign; your sponsorship benefits continue even
                after it is fully repaid.
              </MStatement>
              {!open && slot.partnerName && (
                <MSecured>
                  <Eyebrow>Our exclusive manufacturing partner</Eyebrow>
                  <H3 $size="20px" style={{ marginTop: 6 }}>{slot.partnerName}</H3>
                  <Note style={{ marginTop: 6 }}>
                    The single global partnership has been secured. No further applications are being
                    accepted.
                  </Note>
                </MSecured>
              )}
            </section>

            {/* benefits */}
            <section>
              <MSectionHead>
                <h2>What the partner receives</h2>
                <p>Everything included for the one exclusive global manufacturing &amp; shipping partner.</p>
              </MSectionHead>
              <MBenefitGrid>
                {PARTNER_BENEFITS.map((b, i) => (
                  <MBenefit key={b} $tint={BENEFIT_TINTS[i % BENEFIT_TINTS.length]}>
                    {b}
                  </MBenefit>
                ))}
              </MBenefitGrid>
            </section>

            {/* sponsorship */}
            <section>
              <MSectionHead>
                <h2>Ten-year sponsorship package</h2>
                <p>
                  A decade of sponsorship benefits at no additional sponsorship charge — retained
                  even after the retainer is repaid.
                </p>
              </MSectionHead>
              <MSponsorList>
                {SPONSORSHIP_BENEFITS.map((s) => (
                  <MSponsorRow key={s.benefit}>
                    <span>{s.benefit}</span>
                    <MDuration>{s.duration}</MDuration>
                  </MSponsorRow>
                ))}
              </MSponsorList>
            </section>

            {/* process */}
            <section id="process-m">
              <MSectionHead>
                <h2>How you become the partner</h2>
                <p>
                  Applications are verified and the agreement signed before any payment. Once the one
                  retainer is paid, the portal closes automatically — enforced on the server.
                </p>
              </MSectionHead>
              <MSteps>
                {PARTNER_JOURNEY.map((step, i) => (
                  <MStep key={step}>
                    <MStepNum aria-hidden="true">{i + 1}</MStepNum>
                    {step}
                  </MStep>
                ))}
              </MSteps>
              {open && (
                <>
                  <MHeroCtas style={{ marginTop: 16 }}>
                    <Link
                      href={routes.manufacturingApply}
                      style={{ background: '#FFC425', color: '#1A1730', border: 'none' }}
                    >
                      Apply to become the partner
                    </Link>
                  </MHeroCtas>
                  <Note style={{ marginTop: 12 }}>
                    Already approved?{' '}
                    <Link href={routes.manufacturingAgreement}>Continue to your agreement →</Link>
                  </Note>
                </>
              )}
            </section>

            {/* disclosure */}
            <MDisc>
              <Note>
                All partnership terms, sponsorship deliverables, the retainer and its repayment
                schedule are proposed program terms, finalized only in an executed agreement after
                legal review.
              </Note>
              <Note>
                This portal is a working prototype and does not yet collect real payments. The
                retainer is kept separate from any equity, dividend or other investment offering —
                Morph Tees is not soliciting securities. The {MARKETING_COLLABORATOR} collaboration
                is anticipated and not confirmed.
              </Note>
              <Note>A Creative Design Networks initiative. Morph Tees™ — Wear it. Color it. Transform it.</Note>
            </MDisc>

            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
