'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Body, H1, H3, Note, OutlineButton } from '@/components/ui/primitives';
import { money } from '@/data/cart';
import { routes } from '@/data/site';
import type { AccountSummary } from '@/lib/accounts';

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

// ISO date slice (YYYY-MM-DD) rather than toLocaleDateString(), which differs
// between the server and the browser locale and causes a hydration mismatch.
const date = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

function Empty({ children }: { children: React.ReactNode }) {
  return <Note>{children}</Note>;
}

export function AccountScreen({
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
        <OutlineButton type="button" onClick={() => signOut({ callbackUrl: routes.home })} style={{ minHeight: 44 }}>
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
