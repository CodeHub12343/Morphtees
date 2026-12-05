'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import styled from 'styled-components';
import { dur, ease } from '@/styles/motion';
import { MobileFooter, MobileMenuControl } from '@/components/layout/MobileChrome';
import { Rail, Sheet, StickyBar, VisuallyHidden } from '@/components/ui/primitives';
import { placeholders, routes } from '@/data/site';
import { briefHints, quantities, supportFaqs, supportKinds, timings } from '@/data/faqs';
import { submitSupportRequest } from '@/lib/client/requests';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.white};
`;

/* The support board uses a deep blue head. */
const Dark = styled.div`
  background: #0a1736;
  color: ${({ theme }) => theme.colors.white};
  padding: 0 0 26px;
`;

const Bar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px;
`;

const IconLink = styled(Link)`
  width: 44px;
  height: 44px;
  border-radius: 14px;
  border: 1px solid #1e2f5c;
  background: #122247;
  color: ${({ theme }) => theme.colors.white} !important;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  font-size: 17px;
`;

const Title = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 17px;
`;

const BarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const HeroBody = styled.div`
  padding: 0 18px;

  h1 {
    font-size: 32px;
    line-height: 1.03;
    letter-spacing: -1px;
  }
  h1 span {
    color: #7dd3fc;
  }
  p {
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.55;
    color: #a8bee6;
  }
`;

const SheetBody = styled(Sheet)`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 40px;
  padding-top: 22px;
  padding-bottom: 0;

  h2 {
    font-size: 18px;
  }
`;

const KindGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
`;

const KindCard = styled.button<{ $active: boolean }>`
  text-align: left;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.xl};
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.blue : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#EEF4FF' : '#FFFFFF')};
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 44px;
`;

const KindIcon = styled.span<{ $tint: string }>`
  width: 34px;
  height: 34px;
  border-radius: 12px;
  background: ${({ $tint }) => $tint};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Chip = styled.button<{ $on: boolean }>`
  min-height: 44px;
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.borderStrong)};
  background: ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.white)};
  color: ${({ $on, theme }) => ($on ? theme.colors.white : theme.colors.ink)};
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
`;

const Brief = styled.textarea`
  width: 100%;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  padding: 14px;
  font-size: 16px;
  font-family: ${({ theme }) => theme.fonts.body};
  min-height: 110px;
  resize: vertical;
  background: ${({ theme }) => theme.colors.white};
`;

const RefGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
`;

const RefTile = styled.div<{ $bg: string }>`
  aspect-ratio: 3 / 4;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ $bg }) => $bg};
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const RemoveRef = styled.button`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 26px;
  height: 26px;
  border-radius: 999px;
  border: none;
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
`;

const AddRef = styled.label`
  aspect-ratio: 3 / 4;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px dashed #c9c2e6;
  background: #fbfaff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.violetDeep};
`;

const HiddenFile = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
`;

const CountGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
`;

const CountButton = styled.button<{ $on: boolean }>`
  min-height: 46px;
  border-radius: 14px;
  border: 2px solid ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.border)};
  background: ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.white)};
  color: ${({ $on, theme }) => ($on ? theme.colors.white : theme.colors.ink)};
  font-size: 13px;
  font-weight: 700;
`;

const Field = styled.div`
  flex: 1 1 0;
  min-width: 0;

  label {
    font-size: 13px;
    font-weight: 600;
  }
  input {
    width: 100%;
    margin-top: 6px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 14px;
    padding: 14px;
    min-height: 48px;
    font-size: 16px;
  }
`;

const SummaryCard = styled.section`
  border-radius: 24px;
  background: #eef4ff;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 12px;

  h2 {
    font-size: 17px;
  }
`;

const SummaryRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 14px;
  color: #4a4466;

  strong {
    color: ${({ theme }) => theme.colors.ink};
    text-align: right;
  }
`;

const SentBox = styled.div`
  border-radius: 18px;
  background: ${({ theme }) => theme.colors.white};
  padding: 16px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
`;

const FaqItem = styled.div`
  border-radius: 18px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  overflow: hidden;
`;

const FaqButton = styled.button<{ $open: boolean }>`
  width: 100%;
  min-height: 52px;
  padding: 14px 16px;
  border: none;
  background: ${({ $open, theme }) => ($open ? theme.colors.surface : theme.colors.white)};
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  text-align: left;
  transition: background ${dur.base} ${ease.out};

  span:last-child {
    transition: transform ${dur.base} ${ease.pop};
  }
  &[aria-expanded='true'] span:last-child {
    transform: rotate(180deg);
  }
`;

/**
 * The answer grows its own row open rather than popping in. 0fr → 1fr animates
 * to the real height of the text; visibility keeps a closed answer out of the
 * reading order.
 */
const FaqAnswer = styled.div<{ $open: boolean }>`
  display: grid;
  grid-template-rows: ${({ $open }) => ($open ? '1fr' : '0fr')};
  visibility: ${({ $open }) => ($open ? 'visible' : 'hidden')};
  opacity: ${({ $open }) => ($open ? 1 : 0)};
  transition: grid-template-rows ${dur.base} ${ease.out}, opacity ${dur.base} ${ease.out},
    visibility ${dur.base};

  > p {
    overflow: hidden;
    min-height: 0;
    margin: 0;
    padding: 0 16px 16px;
    font-size: 13px;
    line-height: 1.6;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const ChannelsCard = styled.section`
  border-radius: 24px;
  background: #0a1736;
  color: ${({ theme }) => theme.colors.white};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  h2 {
    font-size: 17px;
  }
`;

const ChannelRow = styled.div<{ $tint: string }>`
  display: flex;
  gap: 12px;
  align-items: center;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: #122247;
  padding: 14px;

  > span:first-child {
    flex: 0 0 auto;
    width: 34px;
    height: 34px;
    border-radius: 12px;
    background: ${({ $tint }) => $tint};
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const HurryCard = styled.section`
  border-radius: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px;
  display: flex;
  gap: 14px;
  align-items: center;
`;

const OpenLink = styled(Link)`
  flex: 0 0 auto;
  min-height: 44px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-radius: 13px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white} !important;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
`;

const Send = styled.button`
  flex: 1 1 0;
  min-height: 52px;
  border-radius: 15px;
  border: none;
  background: ${({ theme }) => theme.colors.blue};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 700;
  font-size: 16px;
`;

const CHANNELS = [
  { label: 'Email', value: placeholders.supportEmail, tint: '#7DD3FC', icon: 'M3 7l9 6 9-6M3 7h18v10H3z' },
  {
    label: 'Phone',
    value: placeholders.supportPhone,
    tint: '#FDE68A',
    icon: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z',
  },
  { label: 'Hours', value: placeholders.supportHours, tint: '#C4B5FD', icon: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z' },
];

const REFS = [
  { name: 'Reference sketch 1', bg: '#E6FBFA', stroke: 5 },
  { name: 'Reference sketch 2', bg: '#FFF1E6', stroke: 3 },
];

export function SupportMobile() {
  const [kind, setKind] = useState(supportKinds[0].shortName);
  const [timing, setTiming] = useState(timings[0]);
  const [count, setCount] = useState(quantities[1]);
  const [hints, setHints] = useState<string[]>([]);
  const [openFaq, setOpenFaq] = useState(0);
  const ideaRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function sendIdea() {
    setError(null);
    setSubmitting(true);
    const result = await submitSupportRequest({
      kind,
      idea: ideaRef.current?.value ?? '',
      timing,
      quantity: count,
      hints,
      contact: { name: nameRef.current?.value ?? '', email: emailRef.current?.value ?? '' },
    });
    setSubmitting(false);
    if (result.ok) setReference(result.reference);
    else setError(result.error);
  }

  return (
    <Wrap>
      <Dark>
        <Bar>
          <IconLink href={routes.home} aria-label="Back home">
            ←
          </IconLink>
          <Title>Support</Title>
          <BarRight>
            <MobileMenuControl
              active={routes.support}
              style={{ border: '1px solid #1e2f5c', background: '#122247' }}
            />
            <IconLink href={routes.portal} aria-label="Open the AI Creation Portal">
            <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true">
              <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l2.2 5.1L19.5 10l-5.3 1.9L12 17l-2.2-5.1L4.5 10l5.3-1.9z" />
              </g>
              </svg>
            </IconLink>
          </BarRight>
        </Bar>
        <HeroBody>
          <h1>
            Tell us the idea.
            <br />
            <span>We&apos;ll draw it.</span>
          </h1>
          <p>
            Stuck on a design, unsure which kit to order, or need artwork made from scratch? Send it
            over and a designer replies.
          </p>
        </HeroBody>
      </Dark>

      <SheetBody>
        <section>
          <h2 style={{ marginBottom: 12 }}>What do you need?</h2>
          <KindGrid>
            {supportKinds.map((k) => (
              <KindCard
                key={k.shortName}
                type="button"
                aria-pressed={k.shortName === kind}
                $active={k.shortName === kind}
                onClick={() => setKind(k.shortName)}
              >
                <KindIcon $tint={k.tint}>
                  <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
                    <g fill="none" stroke="#1A1730" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d={k.icon} />
                    </g>
                  </svg>
                </KindIcon>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 13, lineHeight: 1.25 }}>
                  {k.shortName}
                </span>
                <span style={{ fontSize: 11, lineHeight: 1.45, color: '#5C5775' }}>{k.body}</span>
              </KindCard>
            ))}
          </KindGrid>
        </section>

        <section>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, marginBottom: 10 }}>
            <h2>Describe it</h2>
            <span style={{ fontSize: 12, color: '#7A739E' }}>
              {hints.length ? `${hints.length} tag${hints.length === 1 ? '' : 's'} added` : 'Optional tags below'}
            </span>
          </div>
          <VisuallyHidden as="label" htmlFor="idea">
            Describe the artwork you want
          </VisuallyHidden>
          <Brief
            id="idea"
            ref={ideaRef}
            rows={4}
            placeholder="A sea turtle gliding over a coral reef, bold outlines, easy for a 7-year-old to color, with room for a name along the bottom."
          />
          <Rail style={{ marginTop: 10 }}>
            {briefHints.map((h) => (
              <Chip
                key={h}
                type="button"
                aria-pressed={hints.includes(h)}
                $on={hints.includes(h)}
                onClick={() => setHints((xs) => (xs.includes(h) ? xs.filter((x) => x !== h) : [...xs, h]))}
              >
                {h}
              </Chip>
            ))}
          </Rail>
          <p style={{ margin: '4px 0 0', fontSize: 12, lineHeight: 1.5, color: '#5C5775' }}>
            Tap to add to your brief. The more you say, the closer the first concept lands.
          </p>
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>Reference images</h2>
          <RefGrid>
            {REFS.map((r) => (
              <RefTile key={r.name} $bg={r.bg}>
                <RemoveRef type="button" aria-label={`Remove ${r.name}`}>
                  ×
                </RemoveRef>
                <svg viewBox="0 0 120 150" width={68} height={85} role="img" aria-label={r.name}>
                  <g fill="none" stroke="#1A1730" strokeWidth={r.stroke} strokeLinecap="round" strokeLinejoin="round">
                    <circle cx={60} cy={56} r={22} />
                    <path d="M34 98 q26 -20 52 0 q-26 24 -52 0 z" />
                  </g>
                </svg>
              </RefTile>
            ))}
            <AddRef htmlFor="refs">
              <span style={{ fontSize: 20 }} aria-hidden="true">
                +
              </span>
              Add
            </AddRef>
            <HiddenFile id="refs" type="file" multiple />
          </RefGrid>
          <p style={{ margin: '10px 0 0', fontSize: 12, color: '#5C5775' }}>
            Sketches, photos or inspiration · up to 5 files
          </p>
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>When and how many?</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>Timing</span>
              <Rail>
                {timings.map((t) => (
                  <Chip key={t} type="button" aria-pressed={t === timing} $on={t === timing} onClick={() => setTiming(t)}>
                    {t}
                  </Chip>
                ))}
              </Rail>
            </div>
            <div>
              <span style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 8 }}>How many shirts</span>
              <CountGrid>
                {quantities.map((c) => (
                  <CountButton key={c} type="button" aria-pressed={c === count} $on={c === count} onClick={() => setCount(c)}>
                    {c}
                  </CountButton>
                ))}
              </CountGrid>
            </div>
          </div>
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>Where do we reply?</h2>
          <div style={{ display: 'flex', gap: 10 }}>
            <Field>
              <label htmlFor="sname">Name</label>
              <input id="sname" type="text" ref={nameRef} />
            </Field>
            <Field>
              <label htmlFor="smail">Email</label>
              <input id="smail" type="email" ref={emailRef} />
            </Field>
          </div>
          {error && <p style={{ margin: '10px 0 0', fontSize: 13, color: '#B4245C' }}>{error}</p>}
          {reference && (
            <p style={{ margin: '10px 0 0', fontSize: 13, color: '#1F7A5A', fontWeight: 600 }}>
              Sent · reference {reference}.
            </p>
          )}
        </section>

        <SummaryCard>
          <h2>Your request</h2>
          <SummaryRow>
            <span>Type</span>
            <strong>{kind}</strong>
          </SummaryRow>
          <SummaryRow>
            <span>Timing</span>
            <strong>{timing}</strong>
          </SummaryRow>
          <SummaryRow>
            <span>Quantity</span>
            <strong>{count}</strong>
          </SummaryRow>
          <SummaryRow>
            <span>References</span>
            <strong>{REFS.length} images</strong>
          </SummaryRow>
          <SentBox>
            <span
              style={{
                flex: '0 0 auto',
                width: 30,
                height: 30,
                borderRadius: 999,
                background: '#E4FBF0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg viewBox="0 0 24 24" width={16} height={16} aria-hidden="true">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#1F7A5A" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span style={{ fontSize: 13, lineHeight: 1.55, color: '#5C5775' }}>
              <strong style={{ color: '#1A1730' }}>Sent.</strong> Reference {reference ?? placeholders.requestId}. A designer replies
              to your email with first concepts or questions. Response time: {placeholders.responseTime}.
            </span>
          </SentBox>
        </SummaryCard>

        <section>
          <h2 style={{ marginBottom: 12 }}>Common questions</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {supportFaqs.map((f, i) => {
              const open = i === openFaq;
              return (
                <FaqItem key={f.q}>
                  <FaqButton
                    type="button"
                    $open={open}
                    aria-expanded={open}
                    aria-controls={`faq-${i}`}
                    onClick={() => setOpenFaq(open ? -1 : i)}
                  >
                    <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, lineHeight: 1.3 }}>
                      {f.q}
                    </span>
                    <span aria-hidden="true" style={{ flex: '0 0 auto', fontSize: 17, color: '#5B21B6' }}>
                      {open ? '−' : '+'}
                    </span>
                  </FaqButton>
                  <FaqAnswer id={`faq-${i}`} $open={open}>
                    <p>{f.a}</p>
                  </FaqAnswer>
                </FaqItem>
              );
            })}
          </div>
        </section>

        <ChannelsCard>
          <h2>Other ways to reach us</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {CHANNELS.map((c) => (
              <ChannelRow key={c.label} $tint={c.tint}>
                <span>
                  <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true">
                    <g fill="none" stroke="#0A1736" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                      <path d={c.icon} />
                    </g>
                  </svg>
                </span>
                <span style={{ flex: '1 1 0', minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 13, fontWeight: 700 }}>{c.label}</span>
                  <span style={{ display: 'block', marginTop: 3, fontSize: 13, color: '#A8BEE6' }}>{c.value}</span>
                </span>
              </ChannelRow>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: '#7D92BF' }}>
            Placeholders — replace with the contact details you want published.
          </p>
        </ChannelsCard>

        <HurryCard>
          <span
            style={{
              flex: '0 0 auto',
              width: 44,
              height: 44,
              borderRadius: 14,
              background: '#FFC425',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg viewBox="0 0 24 24" width={22} height={22} aria-hidden="true">
              <g fill="none" stroke="#1A1730" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 3l2.2 5.1L19.5 10l-5.3 1.9L12 17l-2.2-5.1L4.5 10l5.3-1.9z" />
              </g>
            </svg>
          </span>
          <span style={{ flex: '1 1 0', minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15 }}>
              In a hurry?
            </span>
            <span style={{ display: 'block', marginTop: 4, fontSize: 13, lineHeight: 1.45, color: '#5C5775' }}>
              Generate concepts yourself in the AI Portal, from $10.
            </span>
          </span>
          <OpenLink href={routes.portal} aria-label="Open the AI Creation Portal">
            Open
          </OpenLink>
        </HurryCard>

        <MobileFooter />
      </SheetBody>

      <StickyBar>
        <div style={{ flex: '0 0 auto' }}>
          <span style={{ display: 'block', fontSize: 11, color: '#7A739E' }}>Request type</span>
          <strong style={{ display: 'block', fontSize: 14, maxWidth: 120, lineHeight: 1.25 }}>{kind}</strong>
        </div>
        <Send type="button" onClick={sendIdea} disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
          {submitting ? 'Sending…' : 'Send my idea'}
        </Send>
      </StickyBar>
    </Wrap>
  );
}
