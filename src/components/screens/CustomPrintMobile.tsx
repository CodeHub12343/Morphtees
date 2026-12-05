'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import styled from 'styled-components';
import { MobileFooter, MobileMenuControl } from '@/components/layout/MobileChrome';
import { Rail, Sheet, StickyBar } from '@/components/ui/primitives';
import { BrandImage } from '@/components/art/BrandArt';
import { placeholders, routes } from '@/data/site';
import { PRINT_STYLES, SIZE_FIELDS } from '@/components/screens/CustomPrintDesktop';
import { submitPrintQuote } from '@/lib/client/requests';

const Wrap = styled.div`
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.white};
`;

/* The custom-printing board uses a warm dark head rather than the navy one. */
const Dark = styled.div`
  background: #1a1409;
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
  border: 1px solid #3b2f11;
  background: #2a2110;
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
    color: ${({ theme }) => theme.colors.solar};
  }
  p {
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.55;
    color: #d6c8a4;
  }
`;

const Steps = styled.div`
  display: flex;
  gap: 6px;
  margin-top: 16px;
`;

const StepCol = styled.div<{ $on: boolean }>`
  flex: 1 1 0;
  display: flex;
  flex-direction: column;
  gap: 6px;

  > span:first-child {
    height: 4px;
    border-radius: 999px;
    background: ${({ $on, theme }) => ($on ? theme.colors.solar : '#3B2F11')};
    display: block;
  }
  > span:last-child {
    font-size: 10px;
    font-weight: 600;
    color: ${({ $on }) => ($on ? '#FFFFFF' : '#9A8A63')};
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

const FileCard = styled.div`
  border-radius: 22px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 14px;
  display: flex;
  gap: 14px;
  align-items: center;
`;

const FileThumb = styled.span`
  flex: 0 0 auto;
  width: 72px;
  height: 86px;
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const ReadyTag = styled.span`
  display: inline-block;
  margin-top: 7px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: #e4fbf0;
  color: #1f7a5a;
  font-size: 10px;
  font-weight: 700;
`;

const SmallButton = styled.button`
  flex: 0 0 auto;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.white};
  font-size: 13px;
  font-weight: 700;
`;

const AddRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 10px;

  > * {
    flex: 1 1 0;
    min-height: 48px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border-radius: 14px;
    font-size: 14px;
    font-weight: 700;
    text-decoration: none;
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const DashLabel = styled.label`
  border: 1px dashed #c9c2e6;
  background: #fbfaff;
  cursor: pointer;
`;

const HiddenFile = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
  pointer-events: none;
`;

const StyleCard = styled.button<{ $active: boolean }>`
  width: 186px;
  text-align: left;
  padding: 16px;
  border-radius: ${({ theme }) => theme.radii.xl};
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.magenta : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#FFF1F8' : '#FFFFFF')};
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 44px;
`;

const Dot = styled.span<{ $on: boolean }>`
  width: 20px;
  height: 20px;
  border-radius: 999px;
  border: 2px solid ${({ $on, theme }) => ($on ? theme.colors.magenta : theme.colors.borderStrong)};
  background: ${({ $on, theme }) => ($on ? theme.colors.magenta : 'transparent')};
`;

const Field = styled.div`
  flex: 1 1 0;
  min-width: 0;

  label {
    font-size: 13px;
    font-weight: 600;
  }
  input,
  select,
  textarea {
    width: 100%;
    margin-top: 6px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 14px;
    padding: 14px;
    min-height: 48px;
    font-size: 16px;
    background: ${({ theme }) => theme.colors.white};
    font-family: ${({ theme }) => theme.fonts.body};
  }
  textarea {
    min-height: 90px;
    resize: vertical;
  }
`;

const TotalCard = styled.div`
  border-radius: 22px;
  background: ${({ theme }) => theme.colors.ink};
  color: ${({ theme }) => theme.colors.white};
  padding: 18px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

const BulkButton = styled.button<{ $primary?: boolean }>`
  width: 48px;
  height: 48px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: ${({ $primary }) => ($primary ? 'none' : '1px solid #3A3560')};
  background: ${({ $primary, theme }) => ($primary ? theme.colors.solar : theme.colors.deepPanel)};
  color: ${({ $primary, theme }) => ($primary ? theme.colors.ink : theme.colors.white)};
  font-size: 20px;
`;

const SizeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 12px;
`;

const SizeRow = styled.div`
  border-radius: 18px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 12px 12px 10px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const StepButton = styled.button<{ $plus?: boolean }>`
  width: 38px;
  height: 38px;
  border-radius: 12px;
  border: ${({ $plus, theme }) => ($plus ? 'none' : `1px solid ${theme.colors.border}`)};
  background: ${({ $plus, theme }) => ($plus ? theme.colors.surface : theme.colors.white)};
  font-size: 16px;
`;

const SummaryCard = styled.section`
  border-radius: 24px;
  background: #fff9e8;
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

const AfterCard = styled.section`
  border-radius: 24px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 14px;

  h2 {
    font-size: 17px;
  }
`;

const AfterRow = styled.div<{ $tint: string }>`
  display: flex;
  gap: 12px;
  align-items: flex-start;

  > span:first-child {
    flex: 0 0 auto;
    width: 28px;
    height: 28px;
    border-radius: 999px;
    background: ${({ $tint }) => $tint};
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    color: ${({ theme }) => theme.colors.ink};
  }
  > span:last-child {
    font-size: 13px;
    line-height: 1.55;
    color: ${({ theme }) => theme.colors.muted};
  }
`;

const Confirm = styled.div`
  border-radius: 18px;
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 16px;
`;

const Submit = styled.button`
  flex: 1 1 0;
  min-height: 52px;
  border-radius: 15px;
  border: none;
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white};
  font-weight: 700;
  font-size: 16px;
`;

const AFTER = [
  { n: '1', tint: '#FFE9F4', body: 'We confirm receipt on screen and by email.' },
  { n: '2', tint: '#E7F0FF', body: 'Our team checks the artwork for print suitability.' },
  { n: '3', tint: '#FFF4D6', body: 'You receive a quotation with unit price and lead time.' },
  { n: '4', tint: '#E4FBF6', body: 'Approve it and we schedule the production run.' },
];

export function CustomPrintMobile() {
  const [style, setStyle] = useState(PRINT_STYLES[0][1]);
  const [counts, setCounts] = useState<Record<string, number>>(
    Object.fromEntries(SIZE_FIELDS.map(([k, , q]) => [k, q])),
  );

  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const meetsMin = total >= 12;

  const bump = (key: string, d: number) =>
    setCounts((c) => ({ ...c, [key]: Math.max(0, c[key] + d) }));
  const bulk = (d: number) =>
    setCounts((c) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, Math.max(0, v + d)])));

  const colorRef = useRef<HTMLSelectElement>(null);
  const placeRef = useRef<HTMLSelectElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const orgRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const rightsRef = useRef<HTMLInputElement>(null);
  const artworkRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitQuote() {
    setError(null);
    setSubmitting(true);
    const file = artworkRef.current?.files?.[0];
    const sizes = Object.fromEntries(SIZE_FIELDS.map(([k]) => [k, counts[k] ?? 0]));
    const result = await submitPrintQuote({
      style,
      shirtColor: colorRef.current?.value ?? '',
      placement: placeRef.current?.value ?? '',
      sizes,
      instructions: notesRef.current?.value ?? '',
      contact: {
        name: nameRef.current?.value ?? '',
        org: orgRef.current?.value ?? '',
        email: emailRef.current?.value ?? '',
        phone: '',
      },
      artwork: file ? { filename: file.name, size: file.size, type: file.type } : null,
      rightsConfirmed: rightsRef.current?.checked ?? false,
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
          <Title>Custom printing</Title>
          <BarRight>
            <MobileMenuControl
              active={routes.customPrint}
              style={{ border: '1px solid #3b2f11', background: '#2a2110' }}
            />
            <IconLink href={routes.support} aria-label="Contact support">
              ?
            </IconLink>
          </BarRight>
        </Bar>
        <HeroBody>
          <h1>
            Your artwork,
            <br />
            <span>printed in bulk.</span>
          </h1>
          <p>
            Upload a design, tell us the quantity, and our team sends a written quotation. Nothing is
            priced automatically.
          </p>
          <Steps>
            {['Artwork', 'Style', 'Quantity', 'Submit'].map((label, i) => (
              <StepCol key={label} $on={i <= 2}>
                <span aria-hidden="true" />
                <span>{label}</span>
              </StepCol>
            ))}
          </Steps>
        </HeroBody>
      </Dark>

      <SheetBody>
        <section>
          <h2 style={{ marginBottom: 12 }}>1 · Your artwork</h2>
          <FileCard>
            <FileThumb>
              <svg viewBox="0 0 120 150" width={54} height={68} role="img" aria-label="Uploaded artwork preview">
                <g fill="none" stroke="#1A1730" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
                  <circle cx={60} cy={56} r={24} />
                  <path d="M34 98 q26 -20 52 0 q-26 24 -52 0 z" />
                </g>
              </svg>
            </FileThumb>
            <span style={{ flex: '1 1 0', minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>dragon-moon-lineart.svg</span>
              <span style={{ display: 'block', marginTop: 4, fontSize: 12, color: '#5C5775' }}>Vector · 1.2 MB</span>
              <ReadyTag>PRINT READY</ReadyTag>
            </span>
            <SmallButton type="button">Replace</SmallButton>
          </FileCard>
          <AddRow>
            <DashLabel htmlFor="artwork">+ Add another file</DashLabel>
            <HiddenFile
              id="artwork"
              type="file"
              ref={artworkRef}
              onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
            />
            <Link href={routes.portal} style={{ border: '1px solid #E7E4F2' }}>
              Use an AI design
            </Link>
          </AddRow>
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>2 · T-shirt style</h2>
          <Rail>
            {PRINT_STYLES.map(([num, name, body]) => (
              <StyleCard
                key={name}
                type="button"
                aria-pressed={name === style}
                $active={name === style}
                onClick={() => setStyle(name)}
              >
                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: '#7A739E', letterSpacing: '0.3px' }}>{num}</span>
                  <Dot $on={name === style} />
                </span>
                <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 14, lineHeight: 1.25 }}>
                  {name}
                </span>
                <span style={{ fontSize: 12, lineHeight: 1.45, color: '#5C5775' }}>{body}</span>
              </StyleCard>
            ))}
          </Rail>
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <Field>
              <label htmlFor="color">Shirt color</label>
              <select id="color" ref={colorRef}>
                <option>White</option>
                <option>Natural</option>
                <option>Light grey</option>
              </select>
            </Field>
            <Field>
              <label htmlFor="place">Placement</label>
              <select id="place" ref={placeRef}>
                <option>Front chest</option>
                <option>Back panel</option>
                <option>Front and back</option>
              </select>
            </Field>
          </div>
          <p style={{ margin: '10px 0 0', fontSize: 12, lineHeight: 1.55, color: '#5C5775' }}>
            On solar styles we print the photochromic ink around your artwork, never inside the lines.
          </p>
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>3 · Quantity and sizes</h2>
          <TotalCard>
            <span>
              <span style={{ display: 'block', fontSize: 12, color: '#A9A2D0' }}>Total pieces</span>
              <strong style={{ display: 'block', fontFamily: "'Space Grotesk', sans-serif", fontSize: 34, lineHeight: 1.1 }}>
                {total}
              </strong>
              <span
                aria-live="polite"
                style={{ display: 'block', fontSize: 11, marginTop: 4, color: meetsMin ? '#86EFAC' : '#FDBA74' }}
              >
                {meetsMin ? 'Meets the 12-piece minimum' : 'Minimum order is 12 pieces'}
              </span>
            </span>
            <span style={{ display: 'flex', gap: 8 }}>
              <BulkButton type="button" aria-label="Remove one from every size" onClick={() => bulk(-1)}>
                −
              </BulkButton>
              <BulkButton type="button" aria-label="Add one to every size" $primary onClick={() => bulk(1)}>
                +
              </BulkButton>
            </span>
          </TotalCard>
          <SizeGrid>
            {SIZE_FIELDS.map(([key, label]) => (
              <SizeRow key={key}>
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: 12, fontWeight: 700 }}>{label}</span>
                  <span
                    style={{
                      display: 'block',
                      fontSize: 19,
                      fontFamily: "'Space Grotesk', sans-serif",
                      fontWeight: 700,
                      marginTop: 2,
                    }}
                  >
                    {counts[key]}
                  </span>
                </span>
                <span style={{ display: 'flex', gap: 6 }}>
                  <StepButton type="button" aria-label={`Fewer ${label}`} onClick={() => bump(key, -1)}>
                    −
                  </StepButton>
                  <StepButton type="button" $plus aria-label={`More ${label}`} onClick={() => bump(key, 1)}>
                    +
                  </StepButton>
                </span>
              </SizeRow>
            ))}
          </SizeGrid>
        </section>

        <section>
          {/* the tall 5-up band, not the thin promises strip: at phone width the
              thin one shrinks to an unreadable ribbon */}
          <BrandImage piece="facts" radius={14} />
        </section>

        <section>
          <h2 style={{ marginBottom: 12 }}>4 · Details and contact</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <Field>
              <label htmlFor="notes">Special instructions</label>
              <textarea id="notes" ref={notesRef} rows={3} placeholder="Deadline, event date, color matching, packing…" />
            </Field>
            <div style={{ display: 'flex', gap: 10 }}>
              <Field>
                <label htmlFor="pname">Name</label>
                <input id="pname" type="text" ref={nameRef} />
              </Field>
              <Field>
                <label htmlFor="porg">Organization</label>
                <input id="porg" type="text" ref={orgRef} />
              </Field>
            </div>
            <Field>
              <label htmlFor="pmail">Email</label>
              <input id="pmail" type="email" ref={emailRef} aria-describedby="pmailerr" style={{ borderColor: '#E4A2BD' }} />
              <p id="pmailerr" style={{ margin: '7px 0 0', fontSize: 12, color: '#B4245C' }}>
                Enter an email address so we can send the quotation.
              </p>
            </Field>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 13, lineHeight: 1.5, color: '#4A4466' }}>
              <input type="checkbox" ref={rightsRef} style={{ width: 20, height: 20, flex: '0 0 auto', marginTop: 1 }} /> I confirm I
              have the right to print this artwork.
            </label>
            {error && <p style={{ margin: 0, fontSize: 13, color: '#B4245C' }}>{error}</p>}
            {reference && (
              <p style={{ margin: 0, fontSize: 13, color: '#1F7A5A', fontWeight: 600 }}>
                Request received · reference {reference}.
              </p>
            )}
          </div>
        </section>

        <SummaryCard>
          <h2>Request summary</h2>
          <SummaryRow>
            <span>Artwork</span>
            <strong>{fileName ? '1 file attached' : 'No file attached'}</strong>
          </SummaryRow>
          <SummaryRow>
            <span>Style</span>
            <strong>{style}</strong>
          </SummaryRow>
          <SummaryRow>
            <span>Quantity</span>
            <strong>{total} pieces</strong>
          </SummaryRow>
          <SummaryRow>
            <span>Price</span>
            <strong>{placeholders.quotedByTeam}</strong>
          </SummaryRow>
          <p style={{ margin: 0, fontSize: 12, lineHeight: 1.55, color: '#5C5775' }}>
            Every custom request is reviewed by hand. You receive a written quotation by email — no
            price is calculated on this page.
          </p>
        </SummaryCard>

        <AfterCard>
          <h2>After you submit</h2>
          {AFTER.map((a) => (
            <AfterRow key={a.n} $tint={a.tint}>
              <span>{a.n}</span>
              <span>{a.body}</span>
            </AfterRow>
          ))}
          <Confirm>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700 }}>Request received</p>
            <p style={{ margin: '6px 0 0', fontSize: 13, lineHeight: 1.55, color: '#A9A2D0' }}>
              Confirmation state: reference {reference ?? placeholders.requestId}. We email your quotation to the
              address above.
            </p>
          </Confirm>
        </AfterCard>

        <MobileFooter />

        <div style={{ height: 8 }} />
      </SheetBody>

      <StickyBar>
        <div style={{ flex: '0 0 auto' }}>
          <span style={{ display: 'block', fontSize: 11, color: '#7A739E' }}>{total} pieces</span>
          <strong style={{ display: 'block', fontSize: 15, fontFamily: "'Space Grotesk', sans-serif" }}>
            {placeholders.quotedByTeam}
          </strong>
        </div>
        <Submit type="button" onClick={submitQuote} disabled={submitting} style={{ opacity: submitting ? 0.7 : 1 }}>
          {submitting ? 'Submitting…' : 'Submit request'}
        </Submit>
      </StickyBar>
    </Wrap>
  );
}
