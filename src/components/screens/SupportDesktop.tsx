'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import {
  Body,
  H2,
  H3,
  Input,
  Label,
  Note,
  OutlineButton,
  Select,
  TextArea,
} from '@/components/ui/primitives';
import { placeholders, routes } from '@/data/site';
import { supportFaqs, supportKinds } from '@/data/faqs';
import { submitSupportRequest } from '@/lib/client/requests';

const Hero = styled.section`
  padding: 48px var(--gutter) 28px;
  background: #eef4ff;

  h1 {
    font-size: 42px;
    letter-spacing: -1px;
  }

  ${mq.tablet} {
    padding: 36px 28px 24px;
    h1 {
      font-size: 32px;
    }
  }
`;

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  padding: 36px var(--gutter) 64px;
  align-items: flex-start;

  ${mq.tablet} {
    padding: 28px 28px 48px;
  }
`;

const Form = styled.form`
  flex: 999 1 600px;
  min-width: 0;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 22px;
  padding: 30px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const KindGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const KindButton = styled.button<{ $active: boolean }>`
  text-align: left;
  min-height: 44px;
  padding: 16px;
  border-radius: 14px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.blue : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#EEF4FF' : '#FFFFFF')};
`;

const DropZone = styled.div`
  border: 2px dashed #c9c2e6;
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 26px;
  text-align: center;
  background: #fbfaff;
`;

const FileButton = styled.label`
  display: inline-block;
  padding: 12px 20px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
  cursor: pointer;
  font-size: 15px;
  min-height: 44px;
`;

const HiddenFile = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
`;

const BlueButton = styled.button`
  min-height: 52px;
  padding: 0 30px;
  border-radius: 14px;
  border: none;
  background: ${({ theme }) => theme.colors.blue};
  color: ${({ theme }) => theme.colors.white};
  font-size: 16px;
  font-weight: 600;
`;

const Aside = styled.aside`
  flex: 1 1 300px;
  min-width: 0;
  max-width: 380px;
  display: flex;
  flex-direction: column;
  gap: 18px;

  ${mq.tablet} {
    max-width: none;
  }
`;

const Panel = styled.div<{ $bg?: string; $dark?: boolean }>`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;
  background: ${({ $bg }) => $bg ?? '#FFFFFF'};
  ${({ $dark, theme }) =>
    $dark &&
    `background:${theme.colors.navy}; color:${theme.colors.lavender}; border-color:${theme.colors.navy};`}
`;

const Sent = styled.div`
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.white};
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px;
`;

export function SupportDesktop() {
  const [kind, setKind] = useState(supportKinds[0].name);
  const ideaRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const whenRef = useRef<HTMLSelectElement>(null);
  const howManyRef = useRef<HTMLSelectElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendIdea(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const result = await submitSupportRequest({
      kind,
      idea: ideaRef.current?.value ?? '',
      timing: whenRef.current?.value ?? '',
      quantity: howManyRef.current?.value ?? '',
      hints: [],
      contact: { name: nameRef.current?.value ?? '', email: emailRef.current?.value ?? '' },
    });
    setSubmitting(false);
    if (result.ok) setReference(result.reference);
    else setError(result.error);
  }

  return (
    <>
      <SiteHeader active={routes.support} showCta={false} />

      <Hero>
        <h1>Support &amp; design assistance</h1>
        <Body $size="17px" $color="#4A4466" style={{ marginTop: 12, maxWidth: 720 }}>
          Stuck on an idea, unsure which kit to order, or need a drawing made from scratch? Tell our
          team what you have in mind and we will take it from there.
        </Body>
      </Hero>

      <Layout>
        <Form onSubmit={sendIdea}>
          <div>
            <H2 style={{ fontSize: 22 }}>Send us your design idea</H2>
            <Body $size="15px" style={{ marginTop: 8 }}>
              The more you tell us, the closer the first concept will be.
            </Body>
          </div>

          <div>
            <H3 as="h3" $size="15px" style={{ marginBottom: 10 }}>
              What kind of help do you need?
            </H3>
            <KindGrid>
              {supportKinds.map((k) => (
                <KindButton
                  key={k.name}
                  type="button"
                  aria-pressed={k.name === kind}
                  $active={k.name === kind}
                  onClick={() => setKind(k.name)}
                >
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{k.name}</span>
                  <span style={{ display: 'block', marginTop: 5, fontSize: 13, lineHeight: 1.5, color: '#5C5775' }}>
                    {k.body}
                  </span>
                </KindButton>
              ))}
            </KindGrid>
          </div>

          <div>
            <Label htmlFor="idea">Describe the artwork you want</Label>
            <TextArea
              id="idea"
              ref={ideaRef}
              rows={5}
              style={{ marginTop: 7 }}
              placeholder="Example: a sea turtle gliding over a coral reef, bold outlines, suitable for a 7-year-old to color, with room for a name across the bottom."
            />
          </div>

          <div>
            <H3 as="h3" $size="15px" style={{ marginBottom: 10 }}>
              Reference images (optional)
            </H3>
            <DropZone>
              <Body $size="14px" style={{ marginBottom: 14 }}>
                Drop sketches, photos or inspiration here · up to 5 files
              </Body>
              <FileButton htmlFor="refs">Choose files</FileButton>
              <HiddenFile id="refs" type="file" multiple />
            </DropZone>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <Label htmlFor="sname">Your name</Label>
              <Input id="sname" type="text" ref={nameRef} style={{ marginTop: 7 }} />
            </div>
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <Label htmlFor="smail">Email</Label>
              <Input id="smail" type="email" ref={emailRef} style={{ marginTop: 7 }} />
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <Label htmlFor="when">When do you need it?</Label>
              <Select id="when" ref={whenRef} style={{ marginTop: 7 }}>
                <option>No fixed date</option>
                <option>Within 2 weeks</option>
                <option>Within a month</option>
                <option>For a specific event</option>
              </Select>
            </div>
            <div style={{ flex: '1 1 220px', minWidth: 0 }}>
              <Label htmlFor="howmany">How many shirts?</Label>
              <Select id="howmany" ref={howManyRef} style={{ marginTop: 7 }}>
                <option>Just one</option>
                <option>2–11</option>
                <option>12–49</option>
                <option>50 or more</option>
              </Select>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <BlueButton type="submit" disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Sending…' : 'Send my idea'}
            </BlueButton>
            <OutlineButton as={Link} href={routes.portal} style={{ minHeight: 52 }}>
              Try the AI Portal first
            </OutlineButton>
          </div>
          {error && <Note style={{ color: '#B4245C' }}>{error}</Note>}
          {reference && (
            <Note style={{ color: '#1F7A5A' }}>
              Sent · reference {reference}. A designer will reply to the email you gave.
            </Note>
          )}
          <Note>We reply by email. Typical response time is shown on your confirmation screen.</Note>
        </Form>

        <Aside>
          <Panel $bg="#F6F5FB">
            <H3 as="h2" $size="18px" style={{ marginBottom: 12 }}>
              Request sent
            </H3>
            <Sent>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: '#1F7A5A' }}>
                Thanks — we have your idea.
              </p>
              <Body $size="14px" style={{ marginTop: 8 }}>
                Reference {reference ?? placeholders.requestId}. A designer will reply to the email address you
                gave with first concepts or questions.
              </Body>
            </Sent>
          </Panel>

          <Panel>
            <H3 as="h2" $size="18px" style={{ marginBottom: 12 }}>
              Common questions
            </H3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {supportFaqs.map((f) => (
                <div key={f.q}>
                  <H3 $size="15px">{f.q}</H3>
                  <Body $size="14px" style={{ marginTop: 6 }}>
                    {f.a}
                  </Body>
                </div>
              ))}
            </div>
          </Panel>

          <Panel $dark>
            <H3 as="h2" $size="18px" style={{ marginBottom: 10, color: '#FFFFFF' }}>
              Other ways to reach us
            </H3>
            <p style={{ margin: 0, fontSize: 14, lineHeight: 1.7 }}>
              Email: {placeholders.supportEmail}
              <br />
              Phone: {placeholders.supportPhone}
              <br />
              Hours: {placeholders.supportHours}
            </p>
            <Note style={{ marginTop: 12, color: '#8F89B8' }}>
              Placeholders — replace with the contact details you want published.
            </Note>
          </Panel>
        </Aside>
      </Layout>

      <SiteFooter />
    </>
  );
}
