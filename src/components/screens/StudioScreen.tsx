'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { TeeArt } from '@/components/art/TeeArt';
import {
  Body,
  Card,
  H1,
  H3,
  Input,
  Label,
  Note,
  OutlineButton,
  Pill,
  PrimaryButton,
  Select,
  TextArea,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { studioSave } from '@/lib/client/creator';
import { DESIGN_THEMES } from '@/lib/validation/creator';
import type { DesignView } from '@/lib/creators';

/* ------------------------------------------------------------- layout */

const Head = styled.section`
  padding: 40px var(--gutter) 6px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px 16px;
  align-items: flex-end;
  justify-content: space-between;

  h1 {
    font-size: 34px;
    letter-spacing: -1px;
  }
  ${mq.tablet} {
    padding: 28px 28px 6px;
    h1 {
      font-size: 26px;
    }
  }
`;

const Studio = styled.div`
  padding: 16px var(--gutter) 64px;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: 24px;
  align-items: start;
  ${mq.tablet} {
    padding: 12px 28px 48px;
    grid-template-columns: 1fr;
  }
`;

const Stage = styled(Card)<{ $sun: boolean }>`
  position: sticky;
  top: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 24px;
  background: ${({ $sun }) =>
    $sun
      ? 'radial-gradient(130% 120% at 50% 0%, #FFE9A8 0%, #FFF6DC 45%, #FFFFFF 100%)'
      : 'linear-gradient(180deg, #0B0A1F 0%, #171433 100%)'};
  transition: background 500ms ease;
  ${mq.tablet} {
    position: static;
  }
`;

const Toggle = styled.div`
  display: inline-flex;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.pill};
  overflow: hidden;
  background: #fff;
`;

const ToggleBtn = styled.button<{ $on: boolean }>`
  border: none;
  cursor: pointer;
  padding: 9px 18px;
  font-size: 13px;
  font-weight: 600;
  min-height: 40px;
  background: ${({ $on, theme }) => ($on ? theme.colors.violetDeep : 'transparent')};
  color: ${({ $on }) => ($on ? '#fff' : '#5c5775')};
`;

const Controls = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const Grid2 = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const Swatches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const Swatch = styled.button<{ $a: string; $b: string }>`
  width: 40px;
  height: 28px;
  border-radius: 8px;
  cursor: pointer;
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $a, $b }) => `linear-gradient(120deg, ${$a} 0%, ${$a} 50%, ${$b} 50%, ${$b} 100%)`};
`;

const CheckList = styled.ul`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const CheckItem = styled.li<{ $ok: boolean }>`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: ${({ $ok }) => ($ok ? '#1F7A5A' : '#8A5A00')};

  &::before {
    content: ${({ $ok }) => ($ok ? "'✓'" : "'•'")};
    font-weight: 700;
  }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
`;
const OkNote = styled(Note)`
  color: #1f7a5a;
`;

/* ------------------------------------------------------------- presets */

const PRESETS: ReadonlyArray<[string, string, string]> = [
  ['#7C3AED', '#FF2D95', 'Nebula'],
  ['#F97316', '#FACC15', 'Sunburst'],
  ['#06B6D4', '#3B82F6', 'Deep Sea'],
  ['#22C55E', '#A3E635', 'Aurora'],
  ['#EC4899', '#8B5CF6', 'Orchid'],
  ['#EF4444', '#F59E0B', 'Magma'],
];

const isHex = (v: string) => /^#[0-9a-fA-F]{6}$/.test(v.trim());
const isPrice = (v: string) => /^\$?\d+(\.\d{1,2})?$/.test(v.trim());

/* ------------------------------------------------------------- screen */

export function StudioScreen({
  handle,
  initial,
  draftRef,
}: {
  handle: string;
  initial: DesignView | null;
  draftRef: string;
}) {
  const router = useRouter();

  const [ref, setRef] = useState(draftRef);
  const [title, setTitle] = useState(initial?.title ?? '');
  const [themeKey, setThemeKey] = useState<(typeof DESIGN_THEMES)[number]>(
    (initial && (DESIGN_THEMES as readonly string[]).includes(initial.themeKey)
      ? (initial.themeKey as (typeof DESIGN_THEMES)[number])
      : 'Space'),
  );
  const [blurb, setBlurb] = useState(initial?.blurb ?? '');
  const [detail, setDetail] = useState(initial?.detail ?? '');
  const [badge, setBadge] = useState<'Solar Kit' | 'Classic' | 'Premium'>(initial?.badge ?? 'Solar Kit');
  const [price, setPrice] = useState(initial?.price ?? '$69.99');
  const [lineArt, setLineArt] = useState<'rocket' | 'simple' | 'free'>(initial?.lineArt ?? 'rocket');
  const [c1, setC1] = useState(initial?.c1 ?? '#7C3AED');
  const [c2, setC2] = useState(initial?.c2 ?? '#FF2D95');
  const [collaboratorHandle, setCollaboratorHandle] = useState(initial?.collaboratorHandle ?? '');
  const [collaboratorSplit, setCollaboratorSplit] = useState(initial?.collaboratorSplit ?? 0);

  const [sun, setSun] = useState(true);
  const [colored, setColored] = useState(false);
  const [busy, setBusy] = useState<null | 'save' | 'submit'>(null);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  const checks = useMemo(
    () => [
      { label: 'Title added', ok: title.trim().length > 0 },
      { label: 'Short description added', ok: blurb.trim().length > 0 },
      { label: 'Valid price (e.g. $69.99)', ok: isPrice(price) },
      { label: 'Solar colour 1 is a hex colour', ok: isHex(c1) },
      { label: 'Solar colour 2 is a hex colour', ok: isHex(c2) },
      { label: 'Two distinct solar colours', ok: isHex(c1) && isHex(c2) && c1.toLowerCase() !== c2.toLowerCase() },
      { label: 'Aura prints around the line art, never inside it', ok: true },
    ],
    [title, blurb, price, c1, c2],
  );
  const ready = checks.every((c) => c.ok);

  const payload = {
    title,
    themeKey,
    blurb,
    detail,
    badge,
    price,
    lineArt,
    c1,
    c2,
    collaboratorHandle,
    collaboratorSplit,
  };

  async function run(action: 'save' | 'submit') {
    setError(null);
    setSaved(null);
    setBusy(action);
    const result = await studioSave(payload, action, ref || undefined);
    setBusy(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    if (result.submitted) {
      router.push(routes.creator);
      router.refresh();
      return;
    }
    // Draft saved: keep editing the same draft on subsequent saves.
    if (!ref) {
      setRef(result.reference);
      router.replace(`${routes.studio}?draft=${result.reference}`);
    }
    setSaved(result.reference);
  }

  return (
    <>
      <SiteHeader active={routes.creator} showCta={false} />

      <Head>
        <div>
          <H1>Creator Studio</H1>
          <Body $size="15px" $color="#5C5775" style={{ marginTop: 8 }}>
            {ref ? `Editing draft ${ref}` : 'New design'} · @{handle}
          </Body>
        </div>
        <OutlineButton as={Link} href={routes.creator} style={{ minHeight: 44, textDecoration: 'none' }}>
          Back to hub
        </OutlineButton>
      </Head>

      <Studio>
        {/* Live preview */}
        <Stage $sun={sun}>
          <Toggle role="group" aria-label="Lighting">
            <ToggleBtn type="button" $on={!sun} onClick={() => setSun(false)}>
              Indoors
            </ToggleBtn>
            <ToggleBtn type="button" $on={sun} onClick={() => setSun(true)}>
              In sunlight
            </ToggleBtn>
          </Toggle>

          <TeeArt
            width={320}
            label={`Preview of ${title || 'your design'} ${sun ? 'in sunlight' : 'indoors'}`}
            lineArt={lineArt}
            auraColors={[isHex(c1) ? c1 : '#7C3AED', isHex(c2) ? c2 : '#FF2D95', isHex(c1) ? c1 : '#7C3AED']}
            auraOpacity={sun ? 0.85 : 0}
            reacts="background"
            colored={colored}
            fills={{ planet: isHex(c1) ? c1 : '#7C3AED', rocket: isHex(c2) ? c2 : '#FF2D95', star: isHex(c1) ? c1 : '#7C3AED' }}
            printPanel
          />

          <Toggle role="group" aria-label="Colouring">
            <ToggleBtn type="button" $on={!colored} onClick={() => setColored(false)}>
              Line art
            </ToggleBtn>
            <ToggleBtn type="button" $on={colored} onClick={() => setColored(true)}>
              Coloured in
            </ToggleBtn>
          </Toggle>

          <Note style={{ color: sun ? '#8A5A00' : '#C9C4E6', textAlign: 'center' }}>
            The solar aura appears only in sunlight, around the line art — never inside it. Customers
            colour the line art with permanent markers.
          </Note>
        </Stage>

        {/* Controls */}
        <Controls>
          <Card $gap="14px">
            <H3 as="h2" $size="18px">Design</H3>
            <Field>
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Cosmic Wolf" />
            </Field>
            <Grid2>
              <Field>
                <Label htmlFor="theme">Theme</Label>
                <Select id="theme" value={themeKey} onChange={(e) => setThemeKey(e.target.value as typeof themeKey)}>
                  {DESIGN_THEMES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </Select>
              </Field>
              <Field>
                <Label htmlFor="lineArt">Line-art style</Label>
                <Select id="lineArt" value={lineArt} onChange={(e) => setLineArt(e.target.value as typeof lineArt)}>
                  <option value="rocket">Rocket &amp; planet</option>
                  <option value="simple">Simple planet</option>
                  <option value="free">Freeform</option>
                </Select>
              </Field>
            </Grid2>
            <Field>
              <Label htmlFor="blurb">Short description</Label>
              <Input id="blurb" value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="One line shown on the card." />
            </Field>
            <Field>
              <Label htmlFor="detail">Full description (optional)</Label>
              <TextArea id="detail" value={detail} onChange={(e) => setDetail(e.target.value)} />
            </Field>
          </Card>

          <Card $gap="14px">
            <H3 as="h2" $size="18px">Solar colours</H3>
            <Note>Quick kits</Note>
            <Swatches>
              {PRESETS.map(([a, b, name]) => (
                <Swatch
                  key={name}
                  type="button"
                  title={name}
                  aria-label={`Use ${name} palette`}
                  $a={a}
                  $b={b}
                  onClick={() => {
                    setC1(a);
                    setC2(b);
                  }}
                />
              ))}
            </Swatches>
            <Grid2>
              <Field>
                <Label htmlFor="c1">Solar colour 1</Label>
                <Input id="c1" type="color" value={isHex(c1) ? c1 : '#7C3AED'} onChange={(e) => setC1(e.target.value)} style={{ height: 44, padding: 4 }} />
              </Field>
              <Field>
                <Label htmlFor="c2">Solar colour 2</Label>
                <Input id="c2" type="color" value={isHex(c2) ? c2 : '#FF2D95'} onChange={(e) => setC2(e.target.value)} style={{ height: 44, padding: 4 }} />
              </Field>
            </Grid2>
          </Card>

          <Card $gap="14px">
            <H3 as="h2" $size="18px">Pricing &amp; credits</H3>
            <Grid2>
              <Field>
                <Label htmlFor="badge">Kit</Label>
                <Select id="badge" value={badge} onChange={(e) => setBadge(e.target.value as typeof badge)}>
                  <option>Solar Kit</option>
                  <option>Classic</option>
                  <option>Premium</option>
                </Select>
              </Field>
              <Field>
                <Label htmlFor="price">Suggested price</Label>
                <Input id="price" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="$69.99" />
              </Field>
            </Grid2>
            <Grid2>
              <Field>
                <Label htmlFor="collab">Collaborator (optional)</Label>
                <Input id="collab" value={collaboratorHandle} onChange={(e) => setCollaboratorHandle(e.target.value)} placeholder="creator handle" autoCapitalize="none" spellCheck={false} />
              </Field>
              <Field>
                <Label htmlFor="collabSplit">Their share %</Label>
                <Input id="collabSplit" type="number" min={0} max={50} value={collaboratorSplit} onChange={(e) => setCollaboratorSplit(Number(e.target.value))} />
              </Field>
            </Grid2>
            <Note>Prices are proposed retail; commission follows the Creator Program ladder.</Note>
          </Card>

          <Card $gap="12px">
            <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', justifyContent: 'space-between', flexWrap: 'wrap' }}>
              <H3 as="h2" $size="18px">Print readiness</H3>
              <Pill $bg={ready ? '#E4FBF0' : '#FFF4D6'} $color={ready ? '#1F7A5A' : '#8A5A00'}>
                {ready ? 'Ready to submit' : 'In progress'}
              </Pill>
            </div>
            <CheckList>
              {checks.map((c) => (
                <CheckItem key={c.label} $ok={c.ok}>{c.label}</CheckItem>
              ))}
            </CheckList>
          </Card>

          <Actions>
            <OutlineButton type="button" onClick={() => run('save')} disabled={busy !== null} style={{ minHeight: 44 }}>
              {busy === 'save' ? 'Saving…' : 'Save draft'}
            </OutlineButton>
            <PrimaryButton type="button" onClick={() => run('submit')} disabled={busy !== null || !ready} style={{ minHeight: 44 }}>
              {busy === 'submit' ? 'Submitting…' : 'Submit for review'}
            </PrimaryButton>
            {saved && <OkNote>Draft saved · {saved}</OkNote>}
            {error && <ErrorNote>{error}</ErrorNote>}
          </Actions>

          <Note>
            This studio composes designs with the MorphTees solar-active colour engine. Image upload,
            3D preview and the collection builder are planned next and will plug in here. All program
            terms are proposed.
          </Note>
        </Controls>
      </Studio>

      <SiteFooter />
    </>
  );
}
