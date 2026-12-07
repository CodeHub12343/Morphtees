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
  H1,
  H2,
  Input,
  Label,
  Note,
  PrimaryButton,
  Sheet,
  TextArea,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { CAPABILITY_OPTIONS, SPONSORSHIP_YEARS } from '@/lib/manufacturing';
import { submitManufacturingApplication } from '@/lib/client/manufacturing';
import type { ExclusiveSlot } from '@/lib/manufacturing-store';

const Wrap = styled.div`
  padding: 48px var(--gutter) 72px;
  max-width: 820px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;

  ${mq.mobile} {
    padding: 32px 18px 56px;
  }
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const Row = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const Checks = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 18px;

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const Check = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 14px;
  min-height: 40px;

  input {
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
  }
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
`;

const Closed = styled(Card)`
  gap: 10px;
  align-items: flex-start;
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

const MBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding: 24px 18px 0;
`;

const emptyForm = {
  companyName: '',
  website: '',
  contactName: '',
  email: '',
  phone: '',
  country: '',
  monthlyCapacity: '',
  certifications: '',
  message: '',
};

type FormState = typeof emptyForm;

/**
 * The application form, rendered once per responsive tree with its own id
 * prefix so the desktop and mobile copies never share element ids.
 */
function ApplyFields({
  idp,
  form,
  set,
  capabilities,
  toggleCapability,
  accurate,
  setAccurate,
  busy,
  error,
  submit,
}: {
  idp: string;
  form: FormState;
  set: (key: keyof FormState, value: string) => void;
  capabilities: string[];
  toggleCapability: (c: string) => void;
  accurate: boolean;
  setAccurate: (v: boolean) => void;
  busy: boolean;
  error: string | null;
  submit: (e: React.FormEvent) => void;
}) {
  return (
    <form onSubmit={submit}>
      <Card $pad="24px" $gap="18px">
        <Row>
          <Field>
            <Label htmlFor={`${idp}-companyName`}>Company name *</Label>
            <Input id={`${idp}-companyName`} required value={form.companyName} onChange={(e) => set('companyName', e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor={`${idp}-website`}>Company website</Label>
            <Input id={`${idp}-website`} placeholder="https://" value={form.website} onChange={(e) => set('website', e.target.value)} />
          </Field>
        </Row>

        <Row>
          <Field>
            <Label htmlFor={`${idp}-contactName`}>Contact name *</Label>
            <Input id={`${idp}-contactName`} required value={form.contactName} onChange={(e) => set('contactName', e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor={`${idp}-country`}>Country / region *</Label>
            <Input id={`${idp}-country`} required value={form.country} onChange={(e) => set('country', e.target.value)} />
          </Field>
        </Row>

        <Row>
          <Field>
            <Label htmlFor={`${idp}-email`}>Business email *</Label>
            <Input id={`${idp}-email`} type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor={`${idp}-phone`}>Phone</Label>
            <Input id={`${idp}-phone`} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
          </Field>
        </Row>

        <Field>
          <Label>Manufacturing capabilities</Label>
          <Checks>
            {CAPABILITY_OPTIONS.map((c) => (
              <Check key={c}>
                <input type="checkbox" checked={capabilities.includes(c)} onChange={() => toggleCapability(c)} />
                {c}
              </Check>
            ))}
          </Checks>
        </Field>

        <Row>
          <Field>
            <Label htmlFor={`${idp}-monthlyCapacity`}>Monthly production capacity</Label>
            <Input id={`${idp}-monthlyCapacity`} placeholder="e.g. 50,000 units / month" value={form.monthlyCapacity} onChange={(e) => set('monthlyCapacity', e.target.value)} />
          </Field>
          <Field>
            <Label htmlFor={`${idp}-certifications`}>Certifications</Label>
            <Input id={`${idp}-certifications`} placeholder="e.g. WRAP, ISO 9001" value={form.certifications} onChange={(e) => set('certifications', e.target.value)} />
          </Field>
        </Row>

        <Field>
          <Label htmlFor={`${idp}-message`}>Why your company? Experience, references, global reach…</Label>
          <TextArea id={`${idp}-message`} value={form.message} onChange={(e) => set('message', e.target.value)} />
        </Field>

        <Check>
          <input type="checkbox" checked={accurate} onChange={(e) => setAccurate(e.target.checked)} />
          I confirm the information above is accurate.
        </Check>

        {error && <ErrorNote>{error}</ErrorNote>}

        <PrimaryButton type="submit" disabled={busy || !accurate}>
          {busy ? 'Submitting…' : 'Submit application'}
        </PrimaryButton>
        <Note>
          This submits an application for review. It takes no payment and does not reserve the
          position. Investor? <Link href={routes.investors}>Submit a strategic investment inquiry →</Link>
        </Note>
      </Card>
    </form>
  );
}

export function ManufacturingApplyScreen({ slot }: { slot: ExclusiveSlot }) {
  const [form, setForm] = useState(emptyForm);
  const [capabilities, setCapabilities] = useState<string[]>([]);
  const [accurate, setAccurate] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string } | null>(null);
  const [closed, setClosed] = useState(slot.filled);

  function set<K extends keyof typeof emptyForm>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleCapability(c: string) {
    setCapabilities((list) => (list.includes(c) ? list.filter((x) => x !== c) : [...list, c]));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = await submitManufacturingApplication({ ...form, capabilities, accurate });
    setBusy(false);
    if (result.ok) {
      setDone({ reference: result.reference });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (result.closed) setClosed(true);
      setError(result.error);
    }
  }

  const fieldsProps = {
    form,
    set,
    capabilities,
    toggleCapability,
    accurate,
    setAccurate,
    busy,
    error,
    submit,
  };

  // The shared status cards (applications closed / received), content only.
  const closedBody = (
    <>
      <Eyebrow>Applications closed</Eyebrow>
      <H2>The exclusive partnership has been secured</H2>
      <Body $size="15px">
        Only one global manufacturing and shipping partner is selected, and the position has been
        filled. Thank you for your interest.
      </Body>
      <PrimaryButton as={Link} href={routes.manufacturing} style={{ textDecoration: 'none' }}>
        Back to the portal
      </PrimaryButton>
    </>
  );

  const doneBody = done && (
    <>
      <Eyebrow>Application received</Eyebrow>
      <H2>Thank you — we&apos;ll be in touch</H2>
      <Body $size="15px">
        Your reference is <strong>{done.reference}</strong>. Morph Tees will review your
        manufacturing capabilities and contact you about next steps: reviewing and signing the
        exclusive agreement, then reserving the single checkout.
      </Body>
      <Note>
        Submitting an application does not reserve the position — the exclusive slot is claimed only
        when the retainer payment is confirmed.
      </Note>
      <PrimaryButton as={Link} href={routes.manufacturing} style={{ textDecoration: 'none' }}>
        Back to the portal
      </PrimaryButton>
    </>
  );

  const heroTitle = closed ? 'Applications closed' : done ? 'Application received' : 'Apply to become the partner';
  const heroSub = closed
    ? 'Only one global partner is selected, and the position has been filled.'
    : done
      ? 'Thank you — your application is in. Details are below.'
      : `Tell us about your company and capabilities. One global partner is selected — with a ${SPONSORSHIP_YEARS}-year sponsorship and a refundable retainer repaid under the signed agreement.`;

  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.manufacturing} />
        <Wrap>
          {closed ? (
            <Closed $pad="24px">{closedBody}</Closed>
          ) : done ? (
            <Card $pad="24px" $gap="10px">{doneBody}</Card>
          ) : (
            <>
              <div>
                <Eyebrow>Exclusive manufacturing partnership</Eyebrow>
                <H1 style={{ marginTop: 6 }}>Apply to become the partner</H1>
                <Body $size="16px" style={{ marginTop: 10, maxWidth: 640 }}>
                  Tell us about your company and manufacturing capabilities. We verify every
                  applicant before the agreement and checkout. One global partner is selected —
                  including a {SPONSORSHIP_YEARS}-year sponsorship and a refundable retainer repaid
                  under the signed agreement.
                </Body>
              </div>
              <ApplyFields idp="d" {...fieldsProps} />
            </>
          )}
        </Wrap>
        <SiteFooter />
      </DesktopView>

      <MobileView>
        <MDark>
          <MobileTop>
            <MHero>
              <MHeroInner>
                <MEyebrow>Exclusive manufacturing partnership</MEyebrow>
                <MHeroTitle>
                  {closed || done ? heroTitle : (
                    <>
                      Apply to become <span>the partner.</span>
                    </>
                  )}
                </MHeroTitle>
                <MHeroSub>{heroSub}</MHeroSub>
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            {closed ? (
              <Closed $pad="22px">{closedBody}</Closed>
            ) : done ? (
              <Card $pad="22px" $gap="10px">{doneBody}</Card>
            ) : (
              <ApplyFields idp="m" {...fieldsProps} />
            )}
            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
