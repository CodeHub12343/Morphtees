'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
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
  SolarButton,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { PACKAGES, SERVICES, type PackageTier } from '@/lib/partnerships';
import { startPartnershipCheckout } from '@/lib/client/checkout';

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

export function PartnersScreen({ founding, remaining }: { founding: boolean; remaining: number }) {
  const [buying, setBuying] = useState<PackageTier | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function buy(id: PackageTier) {
    setError(null);
    setBuying(id);
    const result = await startPartnershipCheckout(id);
    if (!result.ok) {
      setBuying(null);
      setError(result.error);
    }
  }

  return (
    <>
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
                    <PrimaryButton
                      type="button"
                      onClick={() => buy(pkg.id)}
                      disabled={buying !== null}
                      aria-label={`Get started with ${pkg.name} for ${showFounding ? pkg.foundingLabel : pkg.priceLabel}`}
                    >
                      {buying === pkg.id ? 'Starting…' : 'Get started'}
                    </PrimaryButton>
                  )}
                </PkgCard>
              );
            })}
          </Grid>

          {error && <ErrorNote>{error}</ErrorNote>}
          <Note>
            Packages of $499+ can be paid in milestones (50% at onboarding, 25% at approval, 25% at
            launch). <Link href={routes.support}>Contact us</Link> to arrange it.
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
    </>
  );
}
