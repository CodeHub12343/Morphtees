'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Body, Card, Eyebrow, H1, Input, Label, Note, PrimaryButton, Sheet, SolarButton } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import {
  AGREEMENT_VERSION,
  MARKETING_COLLABORATOR,
  RETAINER_CENTS,
  MONTHLY_CENTS,
  REPAYMENT_MONTHS,
  SPONSORSHIP_YEARS,
  repaymentSchedule,
} from '@/lib/manufacturing';
import { acceptAgreement, startRetainerCheckout } from '@/lib/client/manufacturing';
import type { ExclusiveSlot, ApplicationForAgreement } from '@/lib/manufacturing-store';

function usd(cents: number): string {
  return (cents / 100).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  });
}

const Wrap = styled.div`
  padding: 48px var(--gutter) 72px;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 22px;

  ${mq.mobile} {
    padding: 32px 18px 56px;
  }
`;

const Terms = styled.div`
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: 340px;
  overflow-y: auto;
  padding: 18px 20px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface};
  font-size: 14px;
  line-height: 1.6;

  h4 {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 15px;
    margin: 6px 0 0;
  }
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;

  th,
  td {
    text-align: left;
    padding: 8px 10px;
    border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  }
  td:last-child,
  td:nth-child(2),
  th:last-child,
  th:nth-child(2) {
    text-align: right;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
`;

const Check = styled.label`
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 1.5;

  input {
    width: 18px;
    height: 18px;
    margin-top: 2px;
    flex: 0 0 auto;
  }
`;

const RefForm = styled.form`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  align-items: flex-end;
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
`;

/* ------------------------------------------------------- mobile chrome */

const MDark = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  display: flex;
  flex-direction: column;
  min-height: 100vh;
`;

const MHero = styled.section`
  position: relative;
  margin-top: -73px;
  padding: 96px 18px 30px;
  color: ${({ theme }) => theme.colors.white};
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: -150px;
    right: -110px;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(
      circle,
      rgba(255, 196, 37, 0.48) 0%,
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
    width: 290px;
    height: 290px;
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
  display: block;
  margin-bottom: 8px;
  color: #c4b5fd;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.7px;
  text-transform: uppercase;
`;

const MHeroTitle = styled.h1`
  font-size: clamp(27px, 8.2vw, 36px);
  line-height: 1.07;
  letter-spacing: -0.8px;
  margin-bottom: 10px;
`;

const MHeroSub = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.55;
  color: ${({ theme }) => theme.colors.lavender};
`;

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px 18px 0;
`;

/**
 * One frame for every agreement state: the desktop keeps its header +
 * centred column; the phone gets the landing's navy hero (carrying the state's
 * eyebrow/title/summary) over a white sheet, then the mobile footer.
 */
function Page({
  eyebrow,
  title,
  sub,
  children,
}: {
  eyebrow: string;
  title: React.ReactNode;
  sub?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.manufacturing} />
        <Wrap>
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <H1 style={{ marginTop: 6 }}>{title}</H1>
            {sub && (
              <Body $size="16px" style={{ marginTop: 10, maxWidth: 640 }}>
                {sub}
              </Body>
            )}
          </div>
          {children}
        </Wrap>
        <SiteFooter />
      </DesktopView>

      <MobileView>
        <MDark>
          <MobileTop>
            <MHero>
              <MHeroInner>
                <MEyebrow>{eyebrow}</MEyebrow>
                <MHeroTitle>{title}</MHeroTitle>
                {sub && <MHeroSub>{sub}</MHeroSub>}
              </MHeroInner>
            </MHero>
          </MobileTop>
          <MBody>
            {children}
            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}

export function ManufacturingAgreementScreen({
  slot,
  application,
  refParam,
}: {
  slot: ExclusiveSlot;
  application: ApplicationForAgreement | null;
  refParam: string;
}) {
  const router = useRouter();
  const [lookup, setLookup] = useState('');
  const [accepted, setAccepted] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [name, setName] = useState(application?.contactName ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [partnerRef, setPartnerRef] = useState<string | null>(null);

  const schedule = repaymentSchedule();

  // Position already secured — nothing to sign.
  if (slot.filled) {
    return (
      <Page
        eyebrow="Closed"
        title="The exclusive partnership has been secured"
        sub="The single global position is filled. No further agreements can be signed."
      >
        <PrimaryButton as={Link} href={routes.manufacturing} style={{ textDecoration: 'none', alignSelf: 'flex-start' }}>
          Back to the portal
        </PrimaryButton>
      </Page>
    );
  }

  // No / unknown reference → ask for the approved application reference.
  if (!application) {
    return (
      <Page
        eyebrow="Exclusive manufacturing agreement"
        title="Continue to your agreement"
        sub="Enter the reference from your approved application to review and accept the exclusive manufacturing agreement."
      >
        <Card $pad="24px" $gap="12px">
          {refParam && <ErrorNote>We couldn&apos;t find application {refParam}. Check the reference.</ErrorNote>}
          <RefForm
            onSubmit={(e) => {
              e.preventDefault();
              if (lookup.trim()) router.push(`${routes.manufacturingAgreement}?ref=${encodeURIComponent(lookup.trim())}`);
            }}
          >
            <div style={{ flex: '1 1 240px' }}>
              <Label htmlFor="ref">Application reference</Label>
              <Input id="ref" placeholder="MA-XXXXXX" value={lookup} onChange={(e) => setLookup(e.target.value)} />
            </div>
            <PrimaryButton type="submit">Continue</PrimaryButton>
          </RefForm>
          <Note>
            Haven&apos;t applied yet? <Link href={routes.manufacturingApply}>Start your application →</Link>
          </Note>
        </Card>
      </Page>
    );
  }

  // Found but not approved yet.
  if (!application.approved) {
    return (
      <Page
        eyebrow="Under review"
        title={application.companyName}
        sub={
          <>
            Your application ({application.reference}) is{' '}
            <strong>{application.status.replace(/_/g, ' ')}</strong>. Once Morph Tees verifies your
            manufacturing capabilities and approves it, you can return here to review and accept the
            agreement.
          </>
        }
      >
        <PrimaryButton as={Link} href={routes.manufacturing} style={{ textDecoration: 'none', alignSelf: 'flex-start' }}>
          Back to the portal
        </PrimaryButton>
      </Page>
    );
  }

  // Reservation secured — ready to pay.
  if (partnerRef) {
    return (
      <Page
        eyebrow="Agreement accepted"
        title="You're ready to secure the partnership"
        sub={
          <>
            Your checkout is reserved ({partnerRef}). Complete the refundable{' '}
            <strong>{usd(RETAINER_CENTS)}</strong> retainer to activate exclusive global manufacturing
            rights and your {SPONSORSHIP_YEARS}-year sponsorship. The exclusive position is claimed
            only once payment is confirmed.
          </>
        }
      >
        <Card $pad="24px" $gap="12px">
          {error && <ErrorNote>{error}</ErrorNote>}
          <SolarButton
            type="button"
            disabled={busy}
            onClick={async () => {
              setError(null);
              setBusy(true);
              const result = await startRetainerCheckout(partnerRef);
              if (!result.ok) {
                setBusy(false);
                setError(result.error);
              }
            }}
          >
            {busy ? 'Starting secure checkout…' : `Pay the ${usd(RETAINER_CENTS)} retainer`}
          </SolarButton>
          <Note>
            Your reservation holds the single checkout for 30 minutes. Payment is handled entirely by
            Stripe — Morph Tees never sees your card details.
          </Note>
        </Card>
      </Page>
    );
  }

  // Approved → show the agreement and the accept form.
  return (
    <Page
      eyebrow="Exclusive manufacturing agreement"
      title="Review & accept"
      sub={
        <>
          {application.companyName} — application {application.reference}. Accepting reserves the
          single exclusive checkout so you can pay the retainer.
        </>
      }
    >
      <Card $pad="24px" $gap="16px">
        <Terms>
          <h4>1. Exclusive partnership</h4>
          <div>
            Morph Tees grants {application.companyName} exclusive global manufacturing and shipping
            rights for the Morph Tees Kickstarter campaign, plus a {SPONSORSHIP_YEARS}-year sponsorship
            package, in exchange for a refundable {usd(RETAINER_CENTS)} partnership retainer.
          </div>

          <h4>2. Refundable retainer &amp; repayment</h4>
          <div>
            The {usd(RETAINER_CENTS)} retainer is refundable and repaid at {usd(MONTHLY_CENTS)} per month
            over {REPAYMENT_MONTHS} months beginning after the campaign completes. If the campaign
            generates sufficient available proceeds, Morph Tees may repay the full outstanding balance
            in one lump sum.
          </div>
          <Table>
            <thead>
              <tr><th>Month</th><th>Payment</th><th>Remaining</th></tr>
            </thead>
            <tbody>
              {schedule.map((r) => (
                <tr key={r.month}>
                  <td style={{ textAlign: 'left' }}>{r.month}</td>
                  <td>{usd(r.amountCents)}</td>
                  <td>{usd(r.remainingCents)}</td>
                </tr>
              ))}
            </tbody>
          </Table>

          <h4>3. Ten-year sponsorship</h4>
          <div>
            Sponsorship benefits continue for {SPONSORSHIP_YEARS} years at no additional sponsorship
            charge, retained even after the retainer is fully repaid. Sponsorship does not by itself
            grant exclusive manufacturing rights beyond the Kickstarter campaign.
          </div>

          <h4>4. Marketing &amp; proceeds</h4>
          <div>
            Morph Tees anticipates collaborating with {MARKETING_COLLABORATOR} to market the campaign;
            this collaboration is anticipated, not confirmed. Manufacturing revenue is separate from
            retainer repayment.
          </div>

          <h4>5. To be finalized before funds are collected</h4>
          <div>
            The executed agreement will set the exact repayment start date, obligations if the campaign
            is unsuccessful or canceled, the early full-repayment threshold, the duration of
            exclusivity and the manufacturer&apos;s performance obligations. The retainer is kept
            separate from any equity or investment offering.
          </div>

          <Note>Agreement version {AGREEMENT_VERSION}. This prototype records your acceptance; a legally binding e-signature is completed with the executed agreement.</Note>
        </Terms>

        <Check>
          <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
          I have read and accept the terms of the exclusive manufacturing agreement above.
        </Check>
        <Check>
          <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)} />
          I am authorized to sign on behalf of {application.companyName}.
        </Check>

        <div>
          <Label htmlFor="signer">Full name of authorized signer</Label>
          <Input id="signer" value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        {error && <ErrorNote>{error}</ErrorNote>}

        <PrimaryButton
          type="button"
          disabled={busy || !accepted || !authorized || name.trim().length < 2}
          onClick={async () => {
            setError(null);
            setBusy(true);
            const result = await acceptAgreement(application.reference, name.trim());
            setBusy(false);
            if (result.ok) {
              setPartnerRef(result.partnerRef);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            } else {
              setError(result.error);
            }
          }}
        >
          {busy ? 'Reserving checkout…' : 'Accept & reserve checkout'}
        </PrimaryButton>
        <Note>Accepting reserves the single exclusive checkout for 30 minutes. It does not charge you — payment is the next step.</Note>
      </Card>
    </Page>
  );
}
