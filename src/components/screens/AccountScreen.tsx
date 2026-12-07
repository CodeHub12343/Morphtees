'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Body, H1, H3, Note, OutlineButton, Sheet } from '@/components/ui/primitives';
import { money } from '@/data/cart';
import { routes } from '@/data/site';
import type { AccountSummary } from '@/lib/accounts';

/* =========================================================== shared bits */

// ISO date slice (YYYY-MM-DD) rather than toLocaleDateString(), which differs
// between the server and the browser locale and causes a hydration mismatch.
const date = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

/** The first name, or the part of the email before the @, for the greeting. */
function firstName(user: { name?: string | null; email?: string | null }) {
  const raw = (user.name || user.email || 'there').trim();
  return raw.split(/[\s@]/)[0] || 'there';
}

/* =============================================================== desktop */

const Head = styled.section`
  padding: 44px var(--gutter) 10px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: flex-end;
  justify-content: space-between;

  h1 {
    font-size: 36px;
    letter-spacing: -1px;
  }

  ${mq.tablet} {
    padding: 30px 28px 8px;
    h1 {
      font-size: 28px;
    }
  }
`;

const Layout = styled.div`
  padding: 20px var(--gutter) 64px;
  display: flex;
  flex-direction: column;
  gap: 26px;

  ${mq.tablet} {
    padding: 16px 28px 48px;
  }
`;

const Group = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Rows = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const RowItem = styled.li`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 16px;
  align-items: baseline;
  justify-content: space-between;
  padding: 12px 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.surface};
`;

const Ref = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 600;
`;

const StatusPill = styled.span`
  padding: 3px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: #ece8ff;
  color: ${({ theme }) => theme.colors.violetDeep};
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
`;

function Empty({ children }: { children: React.ReactNode }) {
  return <Note>{children}</Note>;
}

function AccountDesktop({
  user,
  summary,
}: {
  user: { name?: string | null; email?: string | null };
  summary: AccountSummary;
}) {
  return (
    <>
      <SiteHeader active={routes.account} showCta={false} />

      <Head>
        <div>
          <H1>Your account</H1>
          <Body $size="15px" $color="#5C5775" style={{ marginTop: 8 }}>
            Signed in as {user.name || user.email}
          </Body>
        </div>
        <OutlineButton
          type="button"
          onClick={() => signOut({ callbackUrl: routes.home })}
          style={{ minHeight: 44 }}
        >
          Sign out
        </OutlineButton>
      </Head>

      <Layout>
        <Group>
          <H3 as="h2" $size="18px">Pre-orders</H3>
          {summary.preOrders.length === 0 ? (
            <Empty>
              No pre-orders yet. <Link href={routes.shop}>Browse the 20 designs →</Link>
            </Empty>
          ) : (
            <Rows>
              {summary.preOrders.map((o) => (
                <RowItem key={o.reference}>
                  <span>
                    <Ref>{o.reference}</Ref> · {o.units} item{o.units === 1 ? '' : 's'} · {money(o.subtotal)}
                    {o.placedAt && <Note style={{ marginTop: 2 }}>{date(o.placedAt)}</Note>}
                  </span>
                  <StatusPill>{o.status.replace(/_/g, ' ')}</StatusPill>
                </RowItem>
              ))}
            </Rows>
          )}
        </Group>

        <Group>
          <H3 as="h2" $size="18px">Saved AI briefs</H3>
          {summary.designRequests.length === 0 ? (
            <Empty>
              No saved briefs. <Link href={routes.portal}>Open the AI Creation Portal →</Link>
            </Empty>
          ) : (
            <Rows>
              {summary.designRequests.map((d) => (
                <RowItem key={d.reference}>
                  <span style={{ flex: '1 1 320px', minWidth: 0 }}>
                    <Ref>{d.reference}</Ref> · {d.prompt.length > 90 ? `${d.prompt.slice(0, 90)}…` : d.prompt}
                    {d.placedAt && <Note style={{ marginTop: 2 }}>{date(d.placedAt)}</Note>}
                  </span>
                  <StatusPill>{d.status}</StatusPill>
                </RowItem>
              ))}
            </Rows>
          )}
        </Group>

        <Group>
          <H3 as="h2" $size="18px">Print quote requests</H3>
          {summary.printQuotes.length === 0 ? (
            <Empty>
              No quote requests. <Link href={routes.customPrint}>Request custom printing →</Link>
            </Empty>
          ) : (
            <Rows>
              {summary.printQuotes.map((q) => (
                <RowItem key={q.reference}>
                  <span>
                    <Ref>{q.reference}</Ref> · {q.style} · {q.quantity} pieces
                    {q.placedAt && <Note style={{ marginTop: 2 }}>{date(q.placedAt)}</Note>}
                  </span>
                  <StatusPill>{q.status}</StatusPill>
                </RowItem>
              ))}
            </Rows>
          )}
        </Group>

        <Group>
          <H3 as="h2" $size="18px">Sell your designs</H3>
          <Empty>
            Design solar-active tees and earn commissions. <Link href={routes.creator}>Open your creator hub →</Link>
          </Empty>
        </Group>

        <Group>
          <H3 as="h2" $size="18px">Brand partnerships</H3>
          {summary.partnershipOrders.length === 0 ? (
            <Empty>
              No partnership yet. <Link href={routes.partners}>Explore creator &amp; brand partnerships →</Link>
            </Empty>
          ) : (
            <Rows>
              {summary.partnershipOrders.map((p) => (
                <RowItem key={p.reference}>
                  <span>
                    <Ref>{p.reference}</Ref> · {p.packageName} · {money(p.amount / 100)}
                    {p.plan === 'milestones' && (
                      <Note style={{ marginTop: 2 }}>
                        Milestones: {p.installmentsPaid} of {p.installmentsTotal} paid
                      </Note>
                    )}
                    {p.placedAt && <Note style={{ marginTop: 2 }}>{date(p.placedAt)}</Note>}
                  </span>
                  <StatusPill>{p.status.replace(/_/g, ' ')}</StatusPill>
                </RowItem>
              ))}
            </Rows>
          )}
        </Group>

        <Group>
          <H3 as="h2" $size="18px">Support &amp; design requests</H3>
          {summary.supportRequests.length === 0 ? (
            <Empty>
              No requests yet. <Link href={routes.support}>Ask for design help →</Link>
            </Empty>
          ) : (
            <Rows>
              {summary.supportRequests.map((s) => (
                <RowItem key={s.reference}>
                  <span>
                    <Ref>{s.reference}</Ref> · {s.kind}
                    {s.placedAt && <Note style={{ marginTop: 2 }}>{date(s.placedAt)}</Note>}
                  </span>
                  <StatusPill>{s.status}</StatusPill>
                </RowItem>
              ))}
            </Rows>
          )}
        </Group>
      </Layout>

      <SiteFooter />
    </>
  );
}

/* ================================================================ mobile */
/*
 * The phone board does not restate the desktop's stack of bordered boxes.
 * It opens on a navy hero, then a snapshot of counts as a stat mosaic, then
 * the real records as tinted cards, and closes on a program mosaic of the
 * things the account can still do — the same bento/ghost-number language the
 * landing board uses, so the account reads as part of the same product.
 */

const Dark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const Hero = styled.section`
  position: relative;
  /* pulled up under the 73px navigation bar so the two share one background */
  margin-top: -73px;
  padding: 98px 18px 30px;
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

const HeroInner = styled.div`
  position: relative;
  z-index: 1;
`;

const Eyebrow = styled.span`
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

const HeroTitle = styled.h1`
  font-size: clamp(32px, 10.5vw, 44px);
  line-height: 1;
  letter-spacing: -1.2px;
  margin-bottom: 8px;

  span {
    color: ${({ theme }) => theme.colors.solar};
  }
`;

const HeroEmail = styled.p`
  margin: 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.lavender};
  word-break: break-word;
`;

const SignOut = styled.button`
  margin-top: 18px;
  min-height: 44px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 18px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(255, 255, 255, 0.06);
  color: ${({ theme }) => theme.colors.white};
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: rgba(255, 255, 255, 0.12);
  }
`;

const Body2 = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 38px;
  padding: 26px 18px 0;
`;

const SectionHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;

  h2 {
    font-size: 22px;
    letter-spacing: -0.4px;
  }
  a {
    font-size: 14px;
    font-weight: 600;
  }
`;

/* ---- snapshot: counts as a stat mosaic -------------------------------- */

const StatGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const StatTile = styled(Link)<{ $tint: string; $accent: string; $feature?: boolean }>`
  position: relative;
  overflow: hidden;
  grid-column: ${({ $feature }) => ($feature ? '1 / -1' : 'auto')};
  min-height: ${({ $feature }) => ($feature ? '104px' : '112px')};
  padding: 15px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;

  &:hover {
    text-decoration: none;
  }
  &:focus-visible {
    outline: 2px solid ${({ $accent }) => $accent};
    outline-offset: 2px;
  }
`;

const StatNum = styled.span<{ $accent: string }>`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: 40px;
  line-height: 1;
  color: ${({ $accent }) => $accent};
`;

const StatFoot = styled.span`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
`;

const StatLabel = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
  color: ${({ theme }) => theme.colors.ink};
`;

const StatCta = styled.span<{ $accent: string }>`
  font-size: 12px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
  white-space: nowrap;
`;

/* ---- records as tinted cards ------------------------------------------ */

const CatBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const CatTag = styled.span<{ $accent: string }>`
  align-self: flex-start;
  padding: 4px 11px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const DataCard = styled.div<{ $tint: string }>`
  position: relative;
  overflow: hidden;
  border-radius: 16px;
  padding: 13px 14px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const DataTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
`;

const DataRef = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
`;

const DataPill = styled.span<{ $accent: string }>`
  flex: 0 0 auto;
  padding: 3px 10px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid ${({ $accent }) => $accent};
  color: ${({ $accent }) => $accent};
  font-size: 10.5px;
  font-weight: 700;
  text-transform: capitalize;
  white-space: nowrap;
`;

const DataMeta = styled.span`
  font-size: 12.5px;
  line-height: 1.45;
  color: #5c5775;
`;

const DataDate = styled.span`
  font-size: 11px;
  color: #8a84a6;
`;

/* ---- "do more" program mosaic ----------------------------------------- */

const Mosaic = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
`;

const Feature = styled(Link)`
  position: relative;
  overflow: hidden;
  grid-column: 1 / -1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 20px;
  border-radius: 22px;
  background: radial-gradient(130% 150% at 0% 0%, #2d1f63 0%, #140f36 60%, #0b0a1f 100%);
  color: ${({ theme }) => theme.colors.white};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
`;

const FeatTag = styled.span`
  align-self: flex-start;
  padding: 5px 11px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const FeatTitle = styled.strong`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 22px;
  line-height: 1.12;
  letter-spacing: -0.3px;
`;

const FeatBody = styled.p`
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

const FeatCta = styled.span`
  margin-top: 4px;
  font-size: 14px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.solar};
`;

const Tile = styled(Link)<{ $tint: string; $accent: string }>`
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 160px;
  padding: 14px 15px 15px;
  border-radius: 20px;
  background: ${({ $tint }) => $tint};
  border: 1px solid rgba(20, 17, 42, 0.05);
  color: ${({ theme }) => theme.colors.ink};
  text-decoration: none;

  &:hover {
    text-decoration: none;
  }
  &:focus-visible {
    outline: 2px solid ${({ $accent }) => $accent};
    outline-offset: 2px;
  }
`;

const TileNum = styled.span<{ $accent: string }>`
  position: absolute;
  top: 2px;
  right: 14px;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 800;
  font-size: 58px;
  line-height: 1;
  color: ${({ $accent }) => $accent};
  opacity: 0.16;
  pointer-events: none;
`;

const TileTag = styled.span<{ $accent: string }>`
  align-self: flex-start;
  position: relative;
  padding: 3px 9px;
  border-radius: 999px;
  background: ${({ $accent }) => $accent};
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.5px;
  text-transform: uppercase;
`;

const TileTitle = styled.strong`
  position: relative;
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 14px;
  line-height: 1.2;
`;

const TileBody = styled.span`
  position: relative;
  font-size: 12px;
  line-height: 1.4;
  color: #5c5775;
`;

const TileCta = styled.span<{ $accent: string }>`
  position: relative;
  margin-top: auto;
  font-size: 12.5px;
  font-weight: 700;
  color: ${({ $accent }) => $accent};
`;

/** Palette per account area, so each category keeps one colour everywhere. */
const PALETTE = {
  orders: { tint: '#FFE9F4', accent: '#B4245C' },
  briefs: { tint: '#E7F0FF', accent: '#2E7BFF' },
  quotes: { tint: '#EDE7FF', accent: '#7C3AED' },
  partnerships: { tint: '#FFF4D6', accent: '#92610A' },
  support: { tint: '#E4FBF6', accent: '#0E7490' },
} as const;

function AccountMobile({
  user,
  summary,
}: {
  user: { name?: string | null; email?: string | null };
  summary: AccountSummary;
}) {
  const stats = [
    { key: 'orders', label: 'Pre-orders', n: summary.preOrders.length, href: routes.shop, cta: 'Shop →', ...PALETTE.orders },
    { key: 'briefs', label: 'AI briefs', n: summary.designRequests.length, href: routes.portal, cta: 'Create →', ...PALETTE.briefs },
    { key: 'quotes', label: 'Print quotes', n: summary.printQuotes.length, href: routes.customPrint, cta: 'Quote →', ...PALETTE.quotes },
    { key: 'partnerships', label: 'Partnerships', n: summary.partnershipOrders.length, href: routes.partners, cta: 'Explore →', ...PALETTE.partnerships },
  ];

  const hasActivity =
    summary.preOrders.length +
      summary.designRequests.length +
      summary.printQuotes.length +
      summary.partnershipOrders.length +
      summary.supportRequests.length >
    0;

  // Empty areas become opportunity tiles in the closing mosaic.
  const exploreTiles = [
    { show: summary.preOrders.length === 0, tag: 'Shop', title: '20 designs, ready now', body: 'Pick a design and pre-order your colouring kit.', href: routes.shop, cta: 'Browse the shop', ...PALETTE.orders },
    { show: summary.designRequests.length === 0, tag: 'AI Portal', title: 'Describe your own tee', body: 'We draw it as solar-active line art from $10.', href: routes.portal, cta: 'Create with AI', ...PALETTE.briefs },
    { show: summary.printQuotes.length === 0, tag: 'Custom', title: 'Bulk & custom printing', body: 'Get a quote for teams, schools and events.', href: routes.customPrint, cta: 'Request a quote', ...PALETTE.quotes },
    { show: summary.partnershipOrders.length === 0, tag: 'For brands', title: 'Creator & brand partnerships', body: 'Launch your own brand on MorphTees.', href: routes.partners, cta: 'Explore partnerships', ...PALETTE.partnerships },
    { show: summary.supportRequests.length === 0, tag: 'Support', title: 'Need a hand?', body: 'Ask for design, sizing or order help.', href: routes.support, cta: 'Get support', ...PALETTE.support },
  ].filter((t) => t.show);

  return (
    <Dark>
      <MobileTop>
        <Hero>
          <HeroInner>
            <Eyebrow>YOUR ACCOUNT</Eyebrow>
            <HeroTitle>
              Hi, <span>{firstName(user)}.</span>
            </HeroTitle>
            <HeroEmail>{user.email || 'Signed in'}</HeroEmail>
            <SignOut type="button" onClick={() => signOut({ callbackUrl: routes.home })}>
              Sign out
            </SignOut>
          </HeroInner>
        </Hero>
      </MobileTop>

      <Body2>
        {/* snapshot */}
        <section>
          <SectionHead>
            <h2>Snapshot</h2>
          </SectionHead>
          <StatGrid>
            {stats.map((s) => (
              <StatTile key={s.key} href={s.href} $tint={s.tint} $accent={s.accent}>
                <StatNum $accent={s.accent}>{s.n}</StatNum>
                <StatFoot>
                  <StatLabel>{s.label}</StatLabel>
                  <StatCta $accent={s.accent}>{s.cta}</StatCta>
                </StatFoot>
              </StatTile>
            ))}
          </StatGrid>
        </section>

        {/* real records, as cards */}
        {hasActivity && (
          <section>
            <SectionHead>
              <h2>Your activity</h2>
            </SectionHead>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
              {summary.preOrders.length > 0 && (
                <CatBlock>
                  <CatTag $accent={PALETTE.orders.accent}>Pre-orders</CatTag>
                  {summary.preOrders.map((o) => (
                    <DataCard key={o.reference} $tint={PALETTE.orders.tint}>
                      <DataTop>
                        <DataRef>{o.reference}</DataRef>
                        <DataPill $accent={PALETTE.orders.accent}>{o.status.replace(/_/g, ' ')}</DataPill>
                      </DataTop>
                      <DataMeta>
                        {o.units} item{o.units === 1 ? '' : 's'} · {money(o.subtotal)}
                      </DataMeta>
                      {o.placedAt && <DataDate>{date(o.placedAt)}</DataDate>}
                    </DataCard>
                  ))}
                </CatBlock>
              )}

              {summary.designRequests.length > 0 && (
                <CatBlock>
                  <CatTag $accent={PALETTE.briefs.accent}>Saved AI briefs</CatTag>
                  {summary.designRequests.map((d) => (
                    <DataCard key={d.reference} $tint={PALETTE.briefs.tint}>
                      <DataTop>
                        <DataRef>{d.reference}</DataRef>
                        <DataPill $accent={PALETTE.briefs.accent}>{d.status}</DataPill>
                      </DataTop>
                      <DataMeta>{d.prompt.length > 110 ? `${d.prompt.slice(0, 110)}…` : d.prompt}</DataMeta>
                      {d.placedAt && <DataDate>{date(d.placedAt)}</DataDate>}
                    </DataCard>
                  ))}
                </CatBlock>
              )}

              {summary.printQuotes.length > 0 && (
                <CatBlock>
                  <CatTag $accent={PALETTE.quotes.accent}>Print quotes</CatTag>
                  {summary.printQuotes.map((q) => (
                    <DataCard key={q.reference} $tint={PALETTE.quotes.tint}>
                      <DataTop>
                        <DataRef>{q.reference}</DataRef>
                        <DataPill $accent={PALETTE.quotes.accent}>{q.status}</DataPill>
                      </DataTop>
                      <DataMeta>
                        {q.style} · {q.quantity} pieces
                      </DataMeta>
                      {q.placedAt && <DataDate>{date(q.placedAt)}</DataDate>}
                    </DataCard>
                  ))}
                </CatBlock>
              )}

              {summary.partnershipOrders.length > 0 && (
                <CatBlock>
                  <CatTag $accent={PALETTE.partnerships.accent}>Brand partnerships</CatTag>
                  {summary.partnershipOrders.map((p) => (
                    <DataCard key={p.reference} $tint={PALETTE.partnerships.tint}>
                      <DataTop>
                        <DataRef>{p.reference}</DataRef>
                        <DataPill $accent={PALETTE.partnerships.accent}>{p.status.replace(/_/g, ' ')}</DataPill>
                      </DataTop>
                      <DataMeta>
                        {p.packageName} · {money(p.amount / 100)}
                        {p.plan === 'milestones' && ` · milestones ${p.installmentsPaid}/${p.installmentsTotal} paid`}
                      </DataMeta>
                      {p.placedAt && <DataDate>{date(p.placedAt)}</DataDate>}
                    </DataCard>
                  ))}
                </CatBlock>
              )}

              {summary.supportRequests.length > 0 && (
                <CatBlock>
                  <CatTag $accent={PALETTE.support.accent}>Support requests</CatTag>
                  {summary.supportRequests.map((s) => (
                    <DataCard key={s.reference} $tint={PALETTE.support.tint}>
                      <DataTop>
                        <DataRef>{s.reference}</DataRef>
                        <DataPill $accent={PALETTE.support.accent}>{s.status}</DataPill>
                      </DataTop>
                      <DataMeta>{s.kind}</DataMeta>
                      {s.placedAt && <DataDate>{date(s.placedAt)}</DataDate>}
                    </DataCard>
                  ))}
                </CatBlock>
              )}
            </div>
          </section>
        )}

        {/* do more — program mosaic */}
        <section>
          <SectionHead>
            <h2>Do more</h2>
            <Link href={routes.marketplace}>Marketplace →</Link>
          </SectionHead>
          <Mosaic>
            <Feature href={routes.creator}>
              <FeatTag>Creator Program</FeatTag>
              <FeatTitle>Design, publish &amp; earn</FeatTitle>
              <FeatBody>
                Open your creator hub, submit solar-active designs and earn commissions on every sale.
              </FeatBody>
              <FeatCta>
                Open the creator hub <span aria-hidden="true">→</span>
              </FeatCta>
            </Feature>
            {exploreTiles.map((t, i) => (
              <Tile key={t.title} href={t.href} $tint={t.tint} $accent={t.accent}>
                <TileNum $accent={t.accent} aria-hidden="true">{`0${i + 1}`}</TileNum>
                <TileTag $accent={t.accent}>{t.tag}</TileTag>
                <TileTitle>{t.title}</TileTitle>
                <TileBody>{t.body}</TileBody>
                <TileCta $accent={t.accent}>
                  {t.cta} <span aria-hidden="true">→</span>
                </TileCta>
              </Tile>
            ))}
          </Mosaic>
        </section>

        <MobileFooter />
      </Body2>
    </Dark>
  );
}

/* ================================================================ export */

export function AccountScreen({
  user,
  summary,
}: {
  user: { name?: string | null; email?: string | null };
  summary: AccountSummary;
}) {
  return (
    <>
      <DesktopView>
        <AccountDesktop user={user} summary={summary} />
      </DesktopView>
      <MobileView>
        <AccountMobile user={user} summary={summary} />
      </MobileView>
    </>
  );
}
