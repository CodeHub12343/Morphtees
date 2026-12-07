'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import {
  Body,
  Card,
  Eyebrow,
  Grid,
  H2,
  H3,
  Note,
  Pill,
  PrimaryButton,
  Sheet,
  SolarButton,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import {
  PACKAGES,
  SERVICES,
  MILESTONE_SPLITS,
  milestonePlan,
  priceFor,
  supportsMilestones,
  type PackageTier,
} from '@/lib/partnerships';
import { startPartnershipCheckout } from '@/lib/client/checkout';

/** Format a cent amount as a short USD string (e.g. $249, $124.50). */
function usd(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });
}

/** The "50 / 25 / 25" shorthand from the configured splits. */
const SPLIT_LABEL = MILESTONE_SPLITS.map((s) => Math.round(s.fraction * 100)).join('/');

/**
 * The Brand Partnership pricing page. One responsive screen (like Account and
 * Admin) rather than separate desktop/mobile boards: a 7-tier pricing grid is
 * naturally a responsive grid that collapses to one column on a phone.
 *
 * Every figure comes from `@/lib/partnerships`; nothing is priced in the markup.
 * Whether the founding promo applies is decided on the server and passed in, and
 * the checkout route re-checks it — the client price is display only.
 */

/** Marketing teaser for the Creator Program commission ladder (Phase 2/3). */
const COMMISSION_LEVELS = [
  { level: 'New', rate: '5%' },
  { level: 'Rising', rate: '7.5%' },
  { level: 'Bronze', rate: '10%' },
  { level: 'Silver', rate: '12.5%' },
  { level: 'Gold', rate: '15%' },
  { level: 'Platinum', rate: '17.5%' },
  { level: 'Diamond', rate: '20%' },
  { level: 'Elite', rate: '25%' },
  { level: 'Legendary', rate: '30%' },
  { level: 'Global', rate: '35%' },
];

const Hero = styled.section`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 64px var(--gutter) 72px;

  h1 {
    font-size: 54px;
    line-height: 1.04;
    letter-spacing: -1.6px;
    max-width: 820px;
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
      font-size: 32px;
      letter-spacing: -0.8px;
    }
  }
`;

const HeroCtas = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
`;

const FoundingBanner = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-top: 26px;
  padding: 12px 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 196, 37, 0.12);
  border: 1px solid rgba(255, 196, 37, 0.4);
  color: ${({ theme }) => theme.colors.solar};
  font-weight: 600;
  font-size: 14px;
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

const PkgCard = styled(Card)<{ $highlight?: boolean }>`
  gap: 16px;
  ${({ $highlight, theme }) =>
    $highlight &&
    `
      border-color: ${theme.colors.magenta};
      box-shadow: ${theme.shadows.glow};
    `}
`;

const PriceLine = styled.div`
  display: flex;
  align-items: baseline;
  gap: 10px;
  flex-wrap: wrap;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 34px;
    line-height: 1;
  }
  del {
    color: ${({ theme }) => theme.colors.dim};
    font-size: 17px;
  }
  span {
    color: ${({ theme }) => theme.colors.muted};
    font-size: 13px;
  }
`;

const FeatureList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 4px 0 0;

  li {
    position: relative;
    padding-left: 22px;
    font-size: 14px;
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

const Meta = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.muted};
`;

const MetaTag = styled.span`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-weight: 600;
`;

const Spacer = styled.div`
  flex: 1 1 auto;
`;

const Ladder = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 10px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const Rung = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  padding: 12px 14px;
  background: ${({ theme }) => theme.colors.surface};

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 20px;
  }
  span {
    font-size: 12px;
    color: ${({ theme }) => theme.colors.muted};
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

const Disclaimer = styled.div`
  margin-top: 8px;
  padding: 18px 20px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
`;

const MilestoneButton = styled.button`
  align-self: flex-start;
  background: none;
  border: none;
  padding: 2px 0;
  margin-top: -6px;
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.violetDeep};
  text-align: left;
  cursor: pointer;

  &:disabled {
    opacity: 0.5;
    cursor: default;
  }
`;

/* ================================================================ mobile */
/*
 * The phone board speaks the landing's language: a navy hero, then the tiers
 * as elevated colour-accented cards (not a flat one-column grid), the
 * commission ladder as a tinted rate mosaic, and the add-on fees as cards
 * rather than a table squeezed onto a 375px screen.
 */

/** One accent per tier, in the brand's order, so each card has its own colour. */
const TIER_ACCENTS = ['#2E7BFF', '#0E7490', '#B4245C', '#7C3AED', '#92610A', '#B10E63', '#5B21B6'];

const MDark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const MHero = styled.section`
  position: relative;
  margin-top: -73px;
  padding: 96px 18px 32px;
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

const MEyebrow = styled.span`
  display: inline-block;
  margin-bottom: 12px;
  padding: 6px 12px;
  border-radius: 999px;
  background: rgba(255, 196, 37, 0.14);
  border: 1px solid rgba(255, 196, 37, 0.3);
  color: ${({ theme }) => theme.colors.solar};
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
`;

const MHeroTitle = styled.h1`
  font-size: clamp(30px, 9.5vw, 40px);
  line-height: 1.02;
  letter-spacing: -1px;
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
`;

const MFounding = styled.div`
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 18px;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: rgba(255, 196, 37, 0.12);
  border: 1px solid rgba(255, 196, 37, 0.4);
  color: ${({ theme }) => theme.colors.solar};
  font-weight: 600;
  font-size: 12.5px;
`;

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding: 26px 18px 0;
`;

const MSectionHead = styled.div`
  margin-bottom: 14px;

  h2 {
    font-size: 23px;
    letter-spacing: -0.5px;
    line-height: 1.1;
  }
  p {
    margin: 8px 0 0;
    font-size: 13.5px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const MPkgList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const MPkg = styled.div<{ $accent: string; $highlight?: boolean }>`
  position: relative;
  overflow: hidden;
  border-radius: 22px;
  padding: 18px 16px 16px;
  background: #fff;
  border: 1px solid ${({ $highlight, theme }) => ($highlight ? theme.colors.magenta : theme.colors.border)};
  box-shadow: ${({ $highlight, theme }) => ($highlight ? theme.shadows.glow : theme.shadows.card)};
  display: flex;
  flex-direction: column;
  gap: 12px;

  /* a colour cap at the top so the stack reads as distinct tiers, not a list */
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 5px;
    background: ${({ $accent }) => $accent};
  }
`;

const MPkgTop = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 8px;
`;

const MPkgName = styled.strong`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 19px;
  letter-spacing: -0.3px;
`;

const MPkgTagline = styled.span`
  display: block;
  margin-top: 2px;
  font-size: 12.5px;
  color: ${({ theme }) => theme.colors.muted};
`;

const MPrice = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  flex-wrap: wrap;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 30px;
    line-height: 1;
  }
  del {
    color: ${({ theme }) => theme.colors.dim};
    font-size: 15px;
  }
  span {
    color: ${({ theme }) => theme.colors.muted};
    font-size: 12px;
  }
`;

const MMeta = styled.div`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
`;

const MMetaTag = styled.span`
  padding: 4px 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  font-size: 11.5px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.muted};
`;

const MFeatures = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin: 2px 0 0;

  li {
    position: relative;
    padding-left: 20px;
    font-size: 13px;
    line-height: 1.45;
    color: ${({ theme }) => theme.colors.ink};
  }
  li::before {
    content: '';
    position: absolute;
    left: 0;
    top: 6px;
    width: 9px;
    height: 9px;
    border-radius: 3px;
    background: ${({ theme }) => theme.colors.tintSolar};
    box-shadow: inset 0 0 0 2px ${({ theme }) => theme.colors.solar};
  }
`;

const MLadder = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const MRung = styled.div<{ $accent: string; $tint: string }>`
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  padding: 14px 15px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-weight: 800;
    font-size: 26px;
    line-height: 1;
    color: ${({ $accent }) => $accent};
  }
  span {
    display: block;
    margin-top: 4px;
    font-size: 12px;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const MSvcList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MSvcRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 13px 15px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};

  span:first-child {
    font-size: 13.5px;
    line-height: 1.35;
  }
`;

const MSvcFee = styled.span`
  flex: 0 0 auto;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
  white-space: nowrap;
`;

const MDisc = styled.div`
  padding: 16px 16px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
`;

/** A soft tint for a given accent, for the ladder tiles. */
function tintFor(i: number): string {
  const tints = ['#E7F0FF', '#E4FBF6', '#FFE9F4', '#EDE7FF', '#FFF4D6', '#FFE3F1', '#EDE7FF'];
  return tints[i % tints.length];
}

export function PartnersScreen({ founding, remaining }: { founding: boolean; remaining: number }) {
  const [buying, setBuying] = useState<PackageTier | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function buy(id: PackageTier, plan: 'upfront' | 'milestones' = 'upfront') {
    setError(null);
    setBuying(id);
    const result = await startPartnershipCheckout(id, plan);
    if (!result.ok) {
      setBuying(null);
      setError(result.error);
    }
  }

  return (
    <>
      <DesktopView>
      <SiteHeader active={routes.partners} />

      <Hero>
        <Eyebrow $color="#C4B5FD">MorphTees Creator &amp; Brand Partnerships</Eyebrow>
        <h1>Your design. Your brand. Our technology.</h1>
        <Body $size="18px" $color="#C9C4E6" style={{ marginTop: 16, maxWidth: 680 }}>
          Design solar-active tees, publish them on the MorphTees marketplace, and earn
          commissions on every sale. Start free, or choose a partnership package and we handle
          artwork, manufacturing, fulfilment and marketing so you can focus on creating.
        </Body>
        <HeroCtas>
          <SolarButton as={Link} href={routes.creator} style={{ textDecoration: 'none' }}>
            Start free
          </SolarButton>
          <PrimaryButton as="a" href="#packages" style={{ textDecoration: 'none' }}>
            Compare packages
          </PrimaryButton>
        </HeroCtas>
        {founding && (
          <div>
            <FoundingBanner>
              ★ Founding Creator pricing — limited to the first 100 partners
              {remaining > 0 && remaining <= 100 ? ` · ${remaining} left` : ''}
            </FoundingBanner>
          </div>
        )}
      </Hero>

      <Wrap>
        {/* ------------------------------------------------- packages */}
        <Section id="packages">
          <div>
            <H2>Partnership packages</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              A one-time setup fee reflecting the services included. Manufacturing, distribution
              and ongoing marketing are supported through product sales — not charged upfront.
            </Body>
          </div>

          <Grid $cols={3} $tablet={2} $mobile={1} $gap="20px">
            {PACKAGES.map((pkg) => {
              const isFree = pkg.amount === 0;
              const showFounding = founding && pkg.foundingLabel != null;
              // Eligibility and the first-installment amount mirror the server:
              // price from the live founding state, then the milestone split.
              const chargedCents = priceFor(pkg, showFounding);
              const canMilestone = supportsMilestones(pkg.amount);
              const firstInstallment = canMilestone ? milestonePlan(chargedCents)[0].amount : 0;
              return (
                <PkgCard key={pkg.id} $highlight={pkg.highlight}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'start' }}>
                    <div>
                      <H3 $size="20px">{pkg.name}</H3>
                      <Note style={{ marginTop: 2 }}>{pkg.tagline}</Note>
                    </div>
                    {pkg.highlight && <Pill $bg="#FFE3F1" $color="#B10E63">Most popular</Pill>}
                    {showFounding && !pkg.highlight && (
                      <Pill $bg="#FFF4D6" $color="#8A5A00">Founding</Pill>
                    )}
                  </div>

                  <PriceLine>
                    {isFree ? (
                      <strong>Free</strong>
                    ) : showFounding ? (
                      <>
                        <strong>{pkg.foundingLabel}</strong>
                        <del>{pkg.priceLabel}</del>
                        <span>one-time setup</span>
                      </>
                    ) : (
                      <>
                        <strong>{pkg.priceLabel}</strong>
                        <span>one-time setup</span>
                      </>
                    )}
                  </PriceLine>

                  <Meta>
                    <MetaTag>{pkg.designs} designs</MetaTag>
                    <MetaTag>{pkg.samples} sample{pkg.samples === 1 ? '' : 's'}</MetaTag>
                    <MetaTag>{pkg.target}</MetaTag>
                  </Meta>

                  <FeatureList>
                    {pkg.features.map((f) => (
                      <li key={f}>{f}</li>
                    ))}
                  </FeatureList>

                  <Spacer />

                  {isFree ? (
                    <SolarButton as={Link} href={routes.creator} style={{ textDecoration: 'none' }}>
                      Start free
                    </SolarButton>
                  ) : (
                    <>
                      <PrimaryButton
                        type="button"
                        onClick={() => buy(pkg.id)}
                        disabled={buying !== null}
                        aria-label={`Get started with ${pkg.name} for ${showFounding ? pkg.foundingLabel : pkg.priceLabel}`}
                      >
                        {buying === pkg.id ? 'Starting…' : 'Pay in full'}
                      </PrimaryButton>
                      {canMilestone && (
                        <MilestoneButton
                          type="button"
                          onClick={() => buy(pkg.id, 'milestones')}
                          disabled={buying !== null}
                          aria-label={`Pay ${pkg.name} in ${MILESTONE_SPLITS.length} milestones, ${usd(firstInstallment)} today`}
                        >
                          or pay in {MILESTONE_SPLITS.length} ({SPLIT_LABEL}) — {usd(firstInstallment)} today
                        </MilestoneButton>
                      )}
                    </>
                  )}
                </PkgCard>
              );
            })}
          </Grid>

          {error && <ErrorNote>{error}</ErrorNote>}
          <Note>
            Packages of $499+ can be paid in {MILESTONE_SPLITS.length} milestones ({SPLIT_LABEL} —
            onboarding, design approval, launch). Choose <strong>pay in {MILESTONE_SPLITS.length}</strong>{' '}
            on an eligible package: you pay only the first milestone today and we schedule the rest.
          </Note>
        </Section>

        {/* ------------------------------------------------- commissions */}
        <Section>
          <div>
            <H2>Earn more as you grow</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              Every creator starts at 5% and unlocks a higher commission rate as lifetime sales
              grow — up to 35%. No inventory, no equipment, no mandatory upfront investment.
            </Body>
          </div>
          <Ladder>
            {COMMISSION_LEVELS.map((lvl) => (
              <Rung key={lvl.level}>
                <strong>{lvl.rate}</strong>
                <span>{lvl.level} Creator</span>
              </Rung>
            ))}
          </Ladder>
          <Note>
            The commission dashboard, creator storefronts and payouts are rolling out with the
            Creator Program. Commission rates and thresholds shown are proposed program terms.
          </Note>
        </Section>

        {/* ------------------------------------------------- services */}
        <Section>
          <div>
            <H2>Add-on services</H2>
            <Body $size="15px" style={{ marginTop: 8, maxWidth: 680 }}>
              Buy individual services without upgrading your whole package.
            </Body>
          </div>
          <Card $pad="8px 8px 4px">
            <Table>
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Suggested fee</th>
                </tr>
              </thead>
              <tbody>
                {SERVICES.map((s) => (
                  <tr key={s.name}>
                    <td>{s.name}</td>
                    <td>{s.fee}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </Section>

        <Disclaimer>
          <Note>
            All package contents, prices, commission rates and the Founding Creator promotion are
            proposed program terms, to be finalized after manufacturing-cost validation and legal
            review of the creator agreement. Setup fees cover onboarding and the services listed;
            manufacturing and shipping are billed through product sales. Payment is handled by
            Stripe — MorphTees never sees your card details.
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
                <MEyebrow>CREATOR &amp; BRAND PARTNERSHIPS</MEyebrow>
                <MHeroTitle>
                  Your design.
                  <br />
                  Your <span>brand.</span>
                </MHeroTitle>
                <MHeroSub>
                  Design solar-active tees, publish them on the marketplace, and earn on every
                  sale — we handle artwork, manufacturing and fulfilment.
                </MHeroSub>
                <MHeroCtas>
                  <Link href={routes.creator}>Start free</Link>
                  <a href="#packages-m">Compare packages</a>
                </MHeroCtas>
                {founding && (
                  <div>
                    <MFounding>
                      ★ Founding pricing — first 100 partners
                      {remaining > 0 && remaining <= 100 ? ` · ${remaining} left` : ''}
                    </MFounding>
                  </div>
                )}
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            {/* packages */}
            <section id="packages-m">
              <MSectionHead>
                <h2>Partnership packages</h2>
                <p>
                  A one-time setup fee for the services included. Manufacturing and ongoing
                  marketing are supported through product sales — not charged upfront.
                </p>
              </MSectionHead>

              <MPkgList>
                {PACKAGES.map((pkg, i) => {
                  const isFree = pkg.amount === 0;
                  const showFounding = founding && pkg.foundingLabel != null;
                  const chargedCents = priceFor(pkg, showFounding);
                  const canMilestone = supportsMilestones(pkg.amount);
                  const firstInstallment = canMilestone ? milestonePlan(chargedCents)[0].amount : 0;
                  const accent = TIER_ACCENTS[i % TIER_ACCENTS.length];
                  return (
                    <MPkg key={pkg.id} $accent={accent} $highlight={pkg.highlight}>
                      <MPkgTop>
                        <div>
                          <MPkgName>{pkg.name}</MPkgName>
                          <MPkgTagline>{pkg.tagline}</MPkgTagline>
                        </div>
                        {pkg.highlight ? (
                          <Pill $bg="#FFE3F1" $color="#B10E63">Most popular</Pill>
                        ) : showFounding ? (
                          <Pill $bg="#FFF4D6" $color="#8A5A00">Founding</Pill>
                        ) : null}
                      </MPkgTop>

                      <MPrice>
                        {isFree ? (
                          <strong>Free</strong>
                        ) : showFounding ? (
                          <>
                            <strong>{pkg.foundingLabel}</strong>
                            <del>{pkg.priceLabel}</del>
                            <span>one-time setup</span>
                          </>
                        ) : (
                          <>
                            <strong>{pkg.priceLabel}</strong>
                            <span>one-time setup</span>
                          </>
                        )}
                      </MPrice>

                      <MMeta>
                        <MMetaTag>{pkg.designs} designs</MMetaTag>
                        <MMetaTag>{pkg.samples} sample{pkg.samples === 1 ? '' : 's'}</MMetaTag>
                        <MMetaTag>{pkg.target}</MMetaTag>
                      </MMeta>

                      <MFeatures>
                        {pkg.features.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </MFeatures>

                      {isFree ? (
                        <SolarButton as={Link} href={routes.creator} style={{ textDecoration: 'none', justifyContent: 'center' }}>
                          Start free
                        </SolarButton>
                      ) : (
                        <>
                          <PrimaryButton
                            type="button"
                            onClick={() => buy(pkg.id)}
                            disabled={buying !== null}
                            style={{ justifyContent: 'center' }}
                            aria-label={`Get started with ${pkg.name} for ${showFounding ? pkg.foundingLabel : pkg.priceLabel}`}
                          >
                            {buying === pkg.id ? 'Starting…' : 'Pay in full'}
                          </PrimaryButton>
                          {canMilestone && (
                            <MilestoneButton
                              type="button"
                              onClick={() => buy(pkg.id, 'milestones')}
                              disabled={buying !== null}
                              style={{ alignSelf: 'center', marginTop: 0 }}
                              aria-label={`Pay ${pkg.name} in ${MILESTONE_SPLITS.length} milestones, ${usd(firstInstallment)} today`}
                            >
                              or pay in {MILESTONE_SPLITS.length} ({SPLIT_LABEL}) — {usd(firstInstallment)} today
                            </MilestoneButton>
                          )}
                        </>
                      )}
                    </MPkg>
                  );
                })}
              </MPkgList>

              {error && <ErrorNote style={{ marginTop: 12 }}>{error}</ErrorNote>}
              <Note style={{ marginTop: 12 }}>
                Packages of $499+ can be paid in {MILESTONE_SPLITS.length} milestones ({SPLIT_LABEL}).
                You pay only the first milestone today and we schedule the rest.
              </Note>
            </section>

            {/* commissions */}
            <section>
              <MSectionHead>
                <h2>Earn more as you grow</h2>
                <p>
                  Every creator starts at 5% and unlocks a higher rate as lifetime sales grow —
                  up to 35%. No inventory, no equipment, no mandatory upfront investment.
                </p>
              </MSectionHead>
              <MLadder>
                {COMMISSION_LEVELS.map((lvl, i) => (
                  <MRung key={lvl.level} $accent={TIER_ACCENTS[i % TIER_ACCENTS.length]} $tint={tintFor(i)}>
                    <strong>{lvl.rate}</strong>
                    <span>{lvl.level} Creator</span>
                  </MRung>
                ))}
              </MLadder>
              <Note style={{ marginTop: 12 }}>
                The commission dashboard, storefronts and payouts roll out with the Creator
                Program. Rates and thresholds shown are proposed program terms.
              </Note>
            </section>

            {/* services */}
            <section>
              <MSectionHead>
                <h2>Add-on services</h2>
                <p>Buy individual services without upgrading your whole package.</p>
              </MSectionHead>
              <MSvcList>
                {SERVICES.map((s) => (
                  <MSvcRow key={s.name}>
                    <span>{s.name}</span>
                    <MSvcFee>{s.fee}</MSvcFee>
                  </MSvcRow>
                ))}
              </MSvcList>
            </section>

            <MDisc>
              <Note>
                All package contents, prices, commission rates and the Founding Creator promotion
                are proposed program terms, to be finalized after cost validation and legal review.
                Payment is handled by Stripe — MorphTees never sees your card details.
              </Note>
            </MDisc>

            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
