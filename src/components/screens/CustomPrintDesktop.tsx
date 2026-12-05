'use client';

import Link from 'next/link';
import { useRef, useState, type FormEvent } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { BrandImage } from '@/components/art/BrandArt';
import { SiteFooter } from '@/components/layout/SiteFooter';
import {
  Body,
  H2,
  H3,
  Input,
  Label,
  Note,
  OutlineButton,
  PrimaryButton,
  Select,
  TextArea,
} from '@/components/ui/primitives';
import { placeholders, routes } from '@/data/site';
import { submitPrintQuote } from '@/lib/client/requests';

export const PRINT_STYLES: Array<[string, string, string]> = [
  ['STYLE 1', 'Solar Active Color Art Kit', 'Line art plus solar ink around it, with permanent markers.'],
  ['STYLE 2', 'Classic Color Art Tee', 'Line art plus permanent markers, no solar ink.'],
  ['STYLE 3', 'Full Solar Marker Art Tee', 'Line art colored with solar-reactive markers.'],
  ['STYLE 4', 'Blank Solar Art Tee', 'Blank tee supplied with solar-reactive markers.'],
  ['STYLE 5', 'Blank Creative Art Tee', 'Blank tee supplied with permanent fabric markers.'],
  ['PRINT ONLY', 'Plain print, no markers', 'Your artwork printed only — no coloring kit included.'],
];

export const SIZE_FIELDS: Array<[string, string, number]> = [
  ['ys', 'Youth S', 4],
  ['ym', 'Youth M', 8],
  ['yl', 'Youth L', 8],
  ['as', 'Adult S', 6],
  ['am', 'Adult M', 10],
  ['al', 'Adult L', 8],
  ['axl', 'Adult XL', 4],
];

const Hero = styled.section`
  padding: 48px var(--gutter) 28px;
  background: #fff9e8;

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
  flex: 999 1 620px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 28px;
`;

const Fieldset = styled.section`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const DropZone = styled.div`
  border: 2px dashed #c9c2e6;
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 34px;
  text-align: center;
  background: #fbfaff;
`;

const FileButton = styled.label`
  display: inline-block;
  padding: 13px 22px;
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

const FileRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  align-items: center;
`;

const FilePreview = styled.div`
  width: 96px;
  height: 112px;
  border-radius: 12px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const StyleGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;

  ${mq.mobile} {
    grid-template-columns: minmax(0, 1fr);
  }
`;

const StyleButton = styled.button<{ $active: boolean }>`
  text-align: left;
  min-height: 44px;
  padding: 16px;
  border-radius: 14px;
  border: 2px solid ${({ $active, theme }) => ($active ? theme.colors.magenta : theme.colors.border)};
  background: ${({ $active }) => ($active ? '#FFF1F8' : '#FFFFFF')};
`;

const SizeGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 10px;

  ${mq.tablet} {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
`;

const Aside = styled.aside`
  flex: 1 1 300px;
  min-width: 0;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  gap: 18px;

  ${mq.tablet} {
    max-width: none;
  }
`;

const Panel = styled.div<{ $bg?: string; $border?: string }>`
  border: 1px solid ${({ $border, theme }) => $border ?? theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;
  background: ${({ $bg }) => $bg ?? '#FFFFFF'};
`;

const SummaryList = styled.dl`
  margin: 0;
  font-size: 15px;
  line-height: 1.9;
  color: #4a4466;

  > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  dd {
    margin: 0;
    font-weight: 600;
  }
`;

const Confirm = styled.div`
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 20px;
`;

const ErrorNote = styled.p`
  margin: 7px 0 0;
  font-size: 13px;
  color: #b4245c;
`;

function ArtworkPreview() {
  return (
    <svg viewBox="0 0 200 240" width={66} height={79} role="img" aria-label="Uploaded artwork preview">
      <g fill="none" stroke="#1A1730" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={100} cy={94} r={38} />
        <path d="M60 152 q40 -30 80 0 q-40 38 -80 0 z" />
      </g>
    </svg>
  );
}

export function CustomPrintDesktop() {
  const [style, setStyle] = useState(PRINT_STYLES[0][1]);
  const [counts, setCounts] = useState<Record<string, number>>(
    Object.fromEntries(SIZE_FIELDS.map(([k, , q]) => [k, q])),
  );

  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const colorRef = useRef<HTMLSelectElement>(null);
  const placementRef = useRef<HTMLSelectElement>(null);
  const notesRef = useRef<HTMLTextAreaElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const orgRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const rightsRef = useRef<HTMLInputElement>(null);
  const artworkRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [reference, setReference] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitQuote(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const file = artworkRef.current?.files?.[0];
    const sizes = Object.fromEntries(SIZE_FIELDS.map(([k]) => [k, counts[k] ?? 0]));
    const result = await submitPrintQuote({
      style,
      shirtColor: colorRef.current?.value ?? '',
      placement: placementRef.current?.value ?? '',
      sizes,
      instructions: notesRef.current?.value ?? '',
      contact: {
        name: nameRef.current?.value ?? '',
        org: orgRef.current?.value ?? '',
        email: emailRef.current?.value ?? '',
        phone: phoneRef.current?.value ?? '',
      },
      artwork: file ? { filename: file.name, size: file.size, type: file.type } : null,
      rightsConfirmed: rightsRef.current?.checked ?? false,
    });
    setSubmitting(false);
    if (result.ok) setReference(result.reference);
    else setError(result.error);
  }

  return (
    <>
      <SiteHeader active={routes.customPrint} showCta={false} />

      <Hero>
        <h1>Custom printing &amp; quote request</h1>
        <Body $size="17px" style={{ marginTop: 12, maxWidth: 720 }}>
          Send us your own artwork or a design from the AI Creation Portal. Tell us the style,
          quantity and sizes you need, and our team reviews it and returns a quotation. Nothing is
          priced automatically.
        </Body>
      </Hero>

      <Layout>
        <Form onSubmit={submitQuote}>
          <Fieldset>
            <H2 as="h2" style={{ fontSize: 20 }}>
              1 · Your artwork
            </H2>
            <DropZone>
              <p style={{ margin: '0 0 6px', fontSize: 16, fontWeight: 600 }}>Drop your artwork here</p>
              <Body $size="14px" style={{ marginBottom: 16 }}>
                PNG, JPG, SVG, PDF or AI · up to 50 MB per file
              </Body>
              <FileButton htmlFor="artwork">Choose a file</FileButton>
              <HiddenFile
                id="artwork"
                type="file"
                ref={artworkRef}
                onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
              />
            </DropZone>
            <FileRow>
              <FilePreview>
                <ArtworkPreview />
              </FilePreview>
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>dragon-moon-lineart.svg</p>
                <Body $size="13px" style={{ marginTop: 4 }}>
                  Vector · 1.2 MB · resolution looks good for print
                </Body>
              </div>
              <OutlineButton type="button" style={{ minHeight: 44, padding: '0 18px', fontSize: 14 }}>
                Replace
              </OutlineButton>
            </FileRow>
            <Body $size="14px">
              Or <Link href={routes.portal}>pick a saved design from the AI Creation Portal</Link>.
            </Body>
          </Fieldset>

          <Fieldset>
            <H2 as="h2" style={{ fontSize: 20 }}>
              2 · T-shirt style
            </H2>
            <StyleGrid>
              {PRINT_STYLES.map(([, name, body]) => (
                <StyleButton
                  key={name}
                  type="button"
                  aria-pressed={name === style}
                  $active={name === style}
                  onClick={() => setStyle(name)}
                >
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 600 }}>{name}</span>
                  <span style={{ display: 'block', marginTop: 5, fontSize: 13, lineHeight: 1.5, color: '#5C5775' }}>
                    {body}
                  </span>
                </StyleButton>
              ))}
            </StyleGrid>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="color">Shirt color</Label>
                <Select id="color" ref={colorRef} style={{ marginTop: 7 }}>
                  <option>White</option>
                  <option>Natural</option>
                  <option>Light grey</option>
                </Select>
              </div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="placement">Print placement</Label>
                <Select id="placement" ref={placementRef} style={{ marginTop: 7 }}>
                  <option>Front chest, full panel</option>
                  <option>Front chest, centered</option>
                  <option>Back panel</option>
                  <option>Front and back</option>
                </Select>
              </div>
            </div>
            <Note>
              On solar styles we print the photochromic ink around your artwork, never inside the
              lines, so the colored drawing stays readable in sunlight.
            </Note>
          </Fieldset>

          <Fieldset>
            <H2 as="h2" style={{ fontSize: 20 }}>
              3 · Quantity and sizes
            </H2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end' }}>
              <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                <Label htmlFor="qty">Total quantity</Label>
                <Input id="qty" type="number" min={1} value={total} readOnly style={{ marginTop: 7 }} />
              </div>
              <Note style={{ flex: '1 1 240px' }}>
                Minimum order for custom printing is 12 pieces. Larger runs are usually quoted at a
                lower unit price.
                {total < 12 && <strong style={{ color: '#B4245C' }}> Currently below the minimum.</strong>}
              </Note>
            </div>
            <SizeGrid>
              {SIZE_FIELDS.map(([key, label]) => (
                <div key={key}>
                  <Label htmlFor={`sz-${key}`} style={{ display: 'block', fontSize: 12, marginBottom: 6 }}>
                    {label}
                  </Label>
                  <Input
                    id={`sz-${key}`}
                    type="number"
                    min={0}
                    value={counts[key]}
                    onChange={(e) =>
                      setCounts((c) => ({ ...c, [key]: Math.max(0, Number(e.target.value) || 0) }))
                    }
                  />
                </div>
              ))}
            </SizeGrid>
          </Fieldset>

          <Fieldset>
            <H2 as="h2" style={{ fontSize: 20 }}>
              4 · Instructions and contact
            </H2>
            <div>
              <Label htmlFor="notes">Special printing instructions</Label>
              <TextArea
                id="notes"
                ref={notesRef}
                rows={4}
                style={{ marginTop: 7 }}
                placeholder="Deadline, event date, color matching, packing requirements…"
              />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="name">Full name</Label>
                <Input id="name" type="text" ref={nameRef} style={{ marginTop: 7 }} />
              </div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="org">Organization (optional)</Label>
                <Input id="org" type="text" ref={orgRef} style={{ marginTop: 7 }} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="mail">Email</Label>
                <Input id="mail" type="email" ref={emailRef} style={{ marginTop: 7 }} aria-describedby="mailerr" required />
                <ErrorNote id="mailerr">Enter an email address so we can send the quotation.</ErrorNote>
              </div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="tel">Phone (optional)</Label>
                <Input id="tel" type="tel" ref={phoneRef} style={{ marginTop: 7 }} />
              </div>
            </div>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.55, color: '#4A4466' }}>
              <input type="checkbox" ref={rightsRef} style={{ width: 18, height: 18, flex: '0 0 auto', marginTop: 2 }} /> I confirm I
              have the right to print this artwork.
            </label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, paddingTop: 4 }}>
              <PrimaryButton type="submit" disabled={submitting} style={{ minHeight: 52, opacity: submitting ? 0.7 : 1 }}>
                {submitting ? 'Submitting…' : 'Submit quote request'}
              </PrimaryButton>
              <OutlineButton type="button" style={{ minHeight: 52 }}>
                Save draft
              </OutlineButton>
            </div>
            {error && <ErrorNote style={{ fontSize: 14 }}>{error}</ErrorNote>}
            {reference && (
              <Note style={{ color: '#1F7A5A' }}>
                Request received · reference {reference}. We will email your quotation to the address
                you gave.
              </Note>
            )}
          </Fieldset>
        </Form>

        <Aside>
          <Panel $bg="#F6F5FB">
            <H3 as="h2" $size="18px" style={{ marginBottom: 12 }}>
              Request summary
            </H3>
            <SummaryList>
              <div>
                <dt>Artwork</dt>
                <dd>{fileName ? '1 file attached' : 'No file attached'}</dd>
              </div>
              <div>
                <dt>Style</dt>
                <dd>{style}</dd>
              </div>
              <div>
                <dt>Quantity</dt>
                <dd>{total} pieces</dd>
              </div>
              <div>
                <dt>Price</dt>
                <dd>{placeholders.quotedByTeam}</dd>
              </div>
            </SummaryList>
            <Note style={{ marginTop: 14 }}>
              We review every custom request by hand. You will receive a written quotation by email —
              no price is calculated on this page.
            </Note>
          </Panel>

          <Panel $bg="#EDFBF5" $border="#C9F0E4">
            <H3 as="h2" $size="17px" style={{ marginBottom: 10 }}>
              After you submit
            </H3>
            <ol style={{ margin: 0, paddingLeft: 20, fontSize: 14, lineHeight: 1.8, color: '#2F5E51', listStyle: 'decimal' }}>
              <li>We confirm receipt on screen and by email.</li>
              <li>Our team checks the artwork for print suitability.</li>
              <li>You receive a quotation with the unit price and lead time.</li>
              <li>Approve it and we schedule the run.</li>
            </ol>
          </Panel>

          <Panel>
            <H3 as="h2" $size="17px" style={{ marginBottom: 10 }}>
              Submitted
            </H3>
            <Body $size="14px" style={{ marginBottom: 12 }}>
              Confirmation state shown for reference:
            </Body>
            <Confirm>
              <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>Request received</p>
              <p style={{ margin: '8px 0 0', fontSize: 14, lineHeight: 1.6, color: '#C9C4E6' }}>
                Reference {reference ?? placeholders.requestId}. We will email your quotation to the address you
                gave.
              </p>
            </Confirm>
          </Panel>
        </Aside>
      </Layout>

      <figure style={{ margin: 0, padding: '8px var(--gutter) 56px' }}>
        <BrandImage piece="promises" radius={14} />
      </figure>

      <SiteFooter />
    </>
  );
}
