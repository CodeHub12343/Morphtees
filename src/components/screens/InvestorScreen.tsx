'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { MobileFooter, MobileTop } from '@/components/layout/MobileChrome';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { DesktopView, MobileView } from '@/components/layout/Responsive';
import { Body, Card, Eyebrow, H1, H2, Input, Label, Note, PrimaryButton, Select, Sheet, TextArea } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { INVESTOR_RANGES } from '@/lib/validation/manufacturing';
import { submitInvestorInquiry } from '@/lib/client/manufacturing';

const Wrap = styled.div`
  padding: 48px var(--gutter) 72px;
  max-width: 760px;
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
  gap: 18px;
  padding: 24px 18px 0;
`;

const empty = { name: '', email: '', organization: '', phone: '', range: '', message: '' };

type FormState = typeof empty;

/** The notice + inquiry form, rendered once per tree with its own id prefix. */
function InvestorFields({
  idp,
  form,
  set,
  busy,
  error,
  submit,
}: {
  idp: string;
  form: FormState;
  set: (key: keyof FormState, value: string) => void;
  busy: boolean;
  error: string | null;
  submit: (e: React.FormEvent) => void;
}) {
  return (
    <>
      <Card $pad="16px 18px" $bg="#FFF9E8">
        <Note>
          This form is a strategic-interest inquiry only. It takes no payment and is not an offer or
          solicitation of securities. The refundable manufacturing retainer is kept separate from any
          equity or dividend offering. Looking to manufacture?{' '}
          <Link href={routes.manufacturing}>See the manufacturing partnership →</Link>
        </Note>
      </Card>

      <form onSubmit={submit}>
        <Card $pad="24px" $gap="18px">
          <Row>
            <Field>
              <Label htmlFor={`${idp}-name`}>Your name *</Label>
              <Input id={`${idp}-name`} required value={form.name} onChange={(e) => set('name', e.target.value)} />
            </Field>
            <Field>
              <Label htmlFor={`${idp}-organization`}>Organization</Label>
              <Input id={`${idp}-organization`} value={form.organization} onChange={(e) => set('organization', e.target.value)} />
            </Field>
          </Row>
          <Row>
            <Field>
              <Label htmlFor={`${idp}-email`}>Email *</Label>
              <Input id={`${idp}-email`} type="email" required value={form.email} onChange={(e) => set('email', e.target.value)} />
            </Field>
            <Field>
              <Label htmlFor={`${idp}-phone`}>Phone</Label>
              <Input id={`${idp}-phone`} value={form.phone} onChange={(e) => set('phone', e.target.value)} />
            </Field>
          </Row>
          <Field>
            <Label htmlFor={`${idp}-range`}>Interest range (for context)</Label>
            <Select id={`${idp}-range`} value={form.range} onChange={(e) => set('range', e.target.value)}>
              <option value="">Prefer not to say</option>
              {INVESTOR_RANGES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor={`${idp}-message`}>Tell us about your interest *</Label>
            <TextArea id={`${idp}-message`} required value={form.message} onChange={(e) => set('message', e.target.value)} />
          </Field>

          {error && <ErrorNote>{error}</ErrorNote>}

          <PrimaryButton type="submit" disabled={busy}>
            {busy ? 'Submitting…' : 'Submit inquiry'}
          </PrimaryButton>
        </Card>
      </form>
    </>
  );
}

export function InvestorScreen() {
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ reference: string } | null>(null);

  function set<K extends keyof typeof empty>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = await submitInvestorInquiry(form);
    setBusy(false);
    if (result.ok) {
      setDone({ reference: result.reference });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setError(result.error);
    }
  }

  const fieldsProps = { form, set, busy, error, submit };

  const doneBody = done && (
    <>
      <Eyebrow>Inquiry received</Eyebrow>
      <H2>Thank you for your interest</H2>
      <Body $size="15px">
        Your reference is <strong>{done.reference}</strong>. A member of the Morph Tees team will
        reach out to discuss strategic opportunities.
      </Body>
      <PrimaryButton as={Link} href={routes.manufacturing} style={{ textDecoration: 'none' }}>
        Back to the portal
      </PrimaryButton>
    </>
  );

  return (
    <>
      <DesktopView>
        <SiteHeader active={routes.investors} />
        <Wrap>
          {done ? (
            <Card $pad="24px" $gap="10px">{doneBody}</Card>
          ) : (
            <>
              <div>
                <Eyebrow>Strategic investment</Eyebrow>
                <H1 style={{ marginTop: 6 }}>Investor inquiry</H1>
                <Body $size="16px" style={{ marginTop: 10, maxWidth: 620 }}>
                  Interested in the Morph Tees Kickstarter and the road beyond it? Tell us about your
                  interest and we&apos;ll follow up directly.
                </Body>
              </div>
              <InvestorFields idp="d" {...fieldsProps} />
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
                <MEyebrow>Strategic investment</MEyebrow>
                <MHeroTitle>
                  {done ? 'Inquiry received' : (
                    <>
                      Investor <span>inquiry.</span>
                    </>
                  )}
                </MHeroTitle>
                <MHeroSub>
                  {done
                    ? 'Thank you — your inquiry is in. Details are below.'
                    : 'Interested in the Morph Tees Kickstarter and the road beyond it? Tell us about your interest and we’ll follow up directly.'}
                </MHeroSub>
              </MHeroInner>
            </MHero>
          </MobileTop>

          <MBody>
            {done ? (
              <Card $pad="22px" $gap="10px">{doneBody}</Card>
            ) : (
              <InvestorFields idp="m" {...fieldsProps} />
            )}
            <MobileFooter />
          </MBody>
        </MDark>
      </MobileView>
    </>
  );
}
