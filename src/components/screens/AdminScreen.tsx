'use client';

import Link from 'next/link';
import { useState } from 'react';
import { signOut } from 'next-auth/react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Body, H1, H3, Note, OutlineButton, Select } from '@/components/ui/primitives';
import { money } from '@/data/cart';
import { routes } from '@/data/site';
import type { AdminData, SubmissionResource } from '@/lib/admin-shared';
import { STATUS_OPTIONS } from '@/lib/admin-shared';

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

const HeadActions = styled.div`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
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

const Counts = styled.ul`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`;

const CountCard = styled.li`
  flex: 1 1 140px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  padding: 14px 16px;
  background: ${({ theme }) => theme.colors.surface};

  strong {
    display: block;
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 26px;
    line-height: 1.1;
  }
  span {
    font-size: 13px;
    color: #5c5775;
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
  gap: 10px 16px;
  align-items: center;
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

const Control = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  select {
    min-height: 44px;
    text-transform: capitalize;
  }
`;

const date = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

type QueueRow = { reference: string; status: string; placedAt: string | null };

function StatusControl({
  resource,
  reference,
  status,
}: {
  resource: SubmissionResource;
  reference: string;
  status: string;
}) {
  const [value, setValue] = useState(status);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function change(next: string) {
    const previous = value;
    setValue(next);
    setState('saving');
    setMessage('');
    try {
      const res = await fetch(`/api/admin/submissions/${resource}/${encodeURIComponent(reference)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setValue(previous);
        setState('error');
        setMessage(data.error || 'Could not save.');
        return;
      }
      setState('saved');
    } catch {
      setValue(previous);
      setState('error');
      setMessage('Network error.');
    }
  }

  return (
    <Control>
      <label>
        <span style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          Status for {reference}
        </span>
        <Select
          value={value}
          disabled={state === 'saving'}
          onChange={(e) => change(e.target.value)}
        >
          {STATUS_OPTIONS[resource].map((option) => (
            <option key={option} value={option}>
              {option.replace(/_/g, ' ')}
            </option>
          ))}
        </Select>
      </label>
      {state === 'saving' && <Note>Saving…</Note>}
      {state === 'saved' && <Note style={{ color: '#2b8a3e' }}>Saved</Note>}
      {state === 'error' && <Note style={{ color: '#c92a2a' }}>{message}</Note>}
    </Control>
  );
}

function Queue<T extends QueueRow>({
  title,
  resource,
  rows,
  describe,
}: {
  title: string;
  resource: SubmissionResource;
  rows: T[];
  describe: (row: T) => React.ReactNode;
}) {
  return (
    <Group>
      <H3 as="h2" $size="18px">
        {title} <Note as="span" style={{ fontWeight: 400 }}>({rows.length})</Note>
      </H3>
      {rows.length === 0 ? (
        <Note>Nothing here yet.</Note>
      ) : (
        <Rows>
          {rows.map((row) => (
            <RowItem key={row.reference}>
              <span style={{ flex: '1 1 320px', minWidth: 0 }}>
                <Ref>{row.reference}</Ref> · {describe(row)}
                {row.placedAt && <Note style={{ marginTop: 2 }}>{date(row.placedAt)}</Note>}
              </span>
              <StatusControl resource={resource} reference={row.reference} status={row.status} />
            </RowItem>
          ))}
        </Rows>
      )}
    </Group>
  );
}

export function AdminScreen({
  user,
  data,
}: {
  user: { name?: string | null; email?: string | null };
  data: AdminData;
}) {
  return (
    <>
      <SiteHeader active={routes.admin} showCta={false} />

      <Head>
        <div>
          <H1>Admin</H1>
          <Body $size="15px" $color="#5C5775" style={{ marginTop: 8 }}>
            Signed in as {user.name || user.email}
          </Body>
        </div>
        <HeadActions>
          <OutlineButton as={Link} href={routes.admin + '/catalog'} style={{ minHeight: 44, textDecoration: 'none' }}>
            Edit catalog
          </OutlineButton>
          <OutlineButton type="button" onClick={() => signOut({ callbackUrl: routes.home })} style={{ minHeight: 44 }}>
            Sign out
          </OutlineButton>
        </HeadActions>
      </Head>

      <Layout>
        <Counts>
          <CountCard><strong>{data.counts.preorders}</strong><span>Pre-orders</span></CountCard>
          <CountCard><strong>{data.counts['design-requests']}</strong><span>AI briefs</span></CountCard>
          <CountCard><strong>{data.counts['print-quotes']}</strong><span>Print quotes</span></CountCard>
          <CountCard><strong>{data.counts['support-requests']}</strong><span>Support</span></CountCard>
          <CountCard><strong>{data.counts.purchases}</strong><span>Plan sales</span></CountCard>
          <CountCard><strong>{data.counts.partnerships}</strong><span>Partnerships</span></CountCard>
          <CountCard><strong>{data.counts['creator-applications']}</strong><span>Creators</span></CountCard>
          <CountCard><strong>{data.counts['creator-designs']}</strong><span>Creator designs</span></CountCard>
          <CountCard><strong>{data.counts['creator-orders']}</strong><span>Creator sales</span></CountCard>
          <CountCard><strong>{data.counts['payout-requests']}</strong><span>Payouts</span></CountCard>
          <CountCard><strong>{data.counts['manufacturing-applications']}</strong><span>Mfg. applications</span></CountCard>
          <CountCard><strong>{data.counts['investor-inquiries']}</strong><span>Investor inquiries</span></CountCard>
          <CountCard><strong>{data.counts.products}</strong><span>Products</span></CountCard>
        </Counts>

        <Queue
          title="Pre-orders"
          resource="preorders"
          rows={data.preOrders}
          describe={(o) => (
            <>
              {o.name || o.email} · {o.units} item{o.units === 1 ? '' : 's'} · {money(o.subtotal)}
              {o.paid ? ' · Paid' : ' · Unpaid'}
            </>
          )}
        />
        <Queue
          title="AI design briefs"
          resource="design-requests"
          rows={data.designRequests}
          describe={(d) => (d.prompt.length > 90 ? `${d.prompt.slice(0, 90)}…` : d.prompt)}
        />
        <Queue
          title="Print quote requests"
          resource="print-quotes"
          rows={data.printQuotes}
          describe={(q) => (
            <>
              {q.style} · {q.quantity} pieces · {q.email}
            </>
          )}
        />
        <Queue
          title="Support & design requests"
          resource="support-requests"
          rows={data.supportRequests}
          describe={(s) => (
            <>
              {s.kind} · {s.name || s.email}
            </>
          )}
        />
        <Queue
          title="Design-service purchases"
          resource="purchases"
          rows={data.purchases}
          describe={(p) => (
            <>
              {p.planName} · {money(p.amount / 100)} · {p.email || '—'}
            </>
          )}
        />
        <Queue
          title="Brand partnerships"
          resource="partnerships"
          rows={data.partnershipOrders}
          describe={(p) => (
            <>
              {p.packageName} · {money(p.amount / 100)}
              {p.founding ? ' · Founding' : ''} · {p.email || '—'}
            </>
          )}
        />
        <Queue
          title="Creator applications"
          resource="creator-applications"
          rows={data.creatorApplications}
          describe={(c) => (
            <>
              {c.displayName} · @{c.handle} · {c.email || '—'}
            </>
          )}
        />
        <Queue
          title="Creator designs"
          resource="creator-designs"
          rows={data.creatorDesigns}
          describe={(d) => (
            <>
              {d.title} · {d.theme} · @{d.creatorHandle}
            </>
          )}
        />
        <Queue
          title="Creator sales"
          resource="creator-orders"
          rows={data.creatorOrders}
          describe={(o) => (
            <>
              {o.designTitle} · @{o.creatorHandle} · {money(o.amount / 100)} · commission {money(o.commission / 100)}
            </>
          )}
        />
        <Queue
          title="Creator payouts"
          resource="payout-requests"
          rows={data.payouts}
          describe={(p) => (
            <>
              @{p.creatorHandle} · {money(p.amount / 100)} · {p.email || '—'}
            </>
          )}
        />
        <Queue
          title="Manufacturing applications"
          resource="manufacturing-applications"
          rows={data.manufacturingApplications}
          describe={(a) => (
            <>
              {a.companyName} · {a.country} · {a.email || '—'}
            </>
          )}
        />
        <Queue
          title="Investor inquiries"
          resource="investor-inquiries"
          rows={data.investorInquiries}
          describe={(i) => (
            <>
              {i.name}
              {i.organization ? ` · ${i.organization}` : ''}
              {i.range ? ` · ${i.range}` : ''} · {i.email || '—'}
            </>
          )}
        />
      </Layout>

      <SiteFooter />
    </>
  );
}
