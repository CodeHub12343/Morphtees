'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { TeeArt, TeeThumb } from '@/components/art/TeeArt';
import {
  Body,
  Card,
  Grid,
  H1,
  H3,
  Input,
  Label,
  Note,
  Pill,
  PrimaryButton,
  Select,
  TextArea,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { money } from '@/data/cart';
import { levelForSales, nextLevel, rateLabel } from '@/lib/commission';
import { applyAsCreator, submitDesign } from '@/lib/client/creator';
import { DESIGN_THEMES } from '@/lib/validation/creator';
import type { CreatorContext, DesignView } from '@/lib/creators';
import type { CreatorEarnings } from '@/lib/creator-orders';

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
  gap: 24px;
  ${mq.tablet} {
    padding: 16px 28px 48px;
  }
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

const StatusPill = styled.span<{ $tone?: 'ok' | 'wait' | 'no' }>`
  padding: 3px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $tone }) => ($tone === 'ok' ? '#E4FBF0' : $tone === 'no' ? '#FFE3EA' : '#ECE8FF')};
  color: ${({ $tone }) => ($tone === 'ok' ? '#1F7A5A' : $tone === 'no' ? '#B10E3A' : '#5B21B6')};
  font-size: 12px;
  font-weight: 600;
  text-transform: capitalize;
`;

const Preview = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 16px;
`;

const DesignCardInner = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: center;
  text-align: center;
`;

const ErrorNote = styled(Note)`
  color: ${({ theme }) => theme.colors.magenta};
`;
const OkNote = styled(Note)`
  color: #1f7a5a;
`;

function tone(status: string): 'ok' | 'wait' | 'no' {
  if (status === 'approved' || status === 'delivered') return 'ok';
  if (status === 'rejected' || status === 'cancelled' || status === 'suspended') return 'no';
  return 'wait';
}

const date = (iso: string | null) => (iso ? iso.slice(0, 10) : '');

/* --------------------------------------------------------- application form */

function ApplicationForm() {
  const router = useRouter();
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setBusy(true);
    const result = await applyAsCreator({
      handle,
      displayName,
      bio,
      links: { website, instagram, x: '', tiktok: '' },
    });
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
  }

  return (
    <Card $gap="16px">
      <div>
        <H3 as="h2" $size="20px">Become a MorphTees creator</H3>
        <Body $size="14px" style={{ marginTop: 6 }}>
          Apply for a creator storefront. Publish solar-active designs and earn commissions on every
          sale — starting at 5% and rising to 35% as your lifetime sales grow. It is free to join.
        </Body>
      </div>
      <Field>
        <Label htmlFor="handle">Storefront handle</Label>
        <Input
          id="handle"
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="your-brand"
          autoCapitalize="none"
          spellCheck={false}
        />
        <Note>Your public page will be morphtees.com/creators/{handle || 'your-brand'}</Note>
      </Field>
      <Field>
        <Label htmlFor="displayName">Display name</Label>
        <Input id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your brand or artist name" />
      </Field>
      <Field>
        <Label htmlFor="bio">Short bio</Label>
        <TextArea id="bio" value={bio} onChange={(e) => setBio(e.target.value)} placeholder="Tell customers about your art (optional)." />
      </Field>
      <Grid2>
        <Field>
          <Label htmlFor="website">Website (optional)</Label>
          <Input id="website" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
        </Field>
        <Field>
          <Label htmlFor="instagram">Instagram (optional)</Label>
          <Input id="instagram" value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@handle" />
        </Field>
      </Grid2>
      <PrimaryButton type="button" onClick={submit} disabled={busy}>
        {busy ? 'Submitting…' : 'Apply to join'}
      </PrimaryButton>
      {error && <ErrorNote>{error}</ErrorNote>}
      <Note>
        Applications are reviewed by the MorphTees team. The commission dashboard and payouts roll
        out with the Creator Program; rates shown are proposed program terms.
      </Note>
    </Card>
  );
}

/* --------------------------------------------------------- design form */

function DesignForm() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [themeKey, setThemeKey] = useState<(typeof DESIGN_THEMES)[number]>('Space');
  const [blurb, setBlurb] = useState('');
  const [detail, setDetail] = useState('');
  const [badge, setBadge] = useState<'Solar Kit' | 'Classic' | 'Premium'>('Solar Kit');
  const [price, setPrice] = useState('$69.99');
  const [lineArt, setLineArt] = useState<'rocket' | 'simple' | 'free'>('rocket');
  const [c1, setC1] = useState('#7C3AED');
  const [c2, setC2] = useState('#FF2D95');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okRef, setOkRef] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setOkRef(null);
    setBusy(true);
    const result = await submitDesign({ title, themeKey, blurb, detail, badge, price, lineArt, c1, c2 });
    setBusy(false);
    if (result.ok) {
      setOkRef(result.reference);
      setTitle('');
      setBlurb('');
      setDetail('');
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  return (
    <Card $gap="16px">
      <H3 as="h2" $size="20px">Submit a design</H3>
      <Grid2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Field>
            <Label htmlFor="title">Title</Label>
            <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Cosmic Wolf" />
          </Field>
          <Field>
            <Label htmlFor="theme">Theme</Label>
            <Select id="theme" value={themeKey} onChange={(e) => setThemeKey(e.target.value as typeof themeKey)}>
              {DESIGN_THEMES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </Select>
          </Field>
          <Field>
            <Label htmlFor="blurb">Short description</Label>
            <Input id="blurb" value={blurb} onChange={(e) => setBlurb(e.target.value)} placeholder="One line shown on the card." />
          </Field>
          <Field>
            <Label htmlFor="detail">Full description (optional)</Label>
            <TextArea id="detail" value={detail} onChange={(e) => setDetail(e.target.value)} />
          </Field>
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
          <Field>
            <Label htmlFor="lineArt">Line-art style</Label>
            <Select id="lineArt" value={lineArt} onChange={(e) => setLineArt(e.target.value as typeof lineArt)}>
              <option value="rocket">Rocket &amp; planet</option>
              <option value="simple">Simple planet</option>
              <option value="free">Freeform</option>
            </Select>
          </Field>
          <Grid2>
            <Field>
              <Label htmlFor="c1">Solar colour 1</Label>
              <Input id="c1" type="color" value={c1} onChange={(e) => setC1(e.target.value)} style={{ height: 44, padding: 4 }} />
            </Field>
            <Field>
              <Label htmlFor="c2">Solar colour 2</Label>
              <Input id="c2" type="color" value={c2} onChange={(e) => setC2(e.target.value)} style={{ height: 44, padding: 4 }} />
            </Field>
          </Grid2>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <Note>Live preview — in sunlight</Note>
          <Preview>
            <TeeArt
              width={240}
              label={`Preview of ${title || 'your design'} in sunlight`}
              lineArt={lineArt}
              auraColors={[c1, c2, c1]}
              auraOpacity={0.85}
              reacts="background"
              printPanel
            />
          </Preview>
          <Note>
            The solar colours light up the area around the line art — never inside it. Customers
            colour the line art with permanent markers.
          </Note>
        </div>
      </Grid2>

      <PrimaryButton type="button" onClick={submit} disabled={busy}>
        {busy ? 'Submitting…' : 'Submit for review'}
      </PrimaryButton>
      {okRef && <OkNote>Submitted · reference {okRef}. The team will review it shortly.</OkNote>}
      {error && <ErrorNote>{error}</ErrorNote>}
    </Card>
  );
}

/* --------------------------------------------------------- designs list */

function DesignCard({ d }: { d: DesignView }) {
  return (
    <Card $pad="18px">
      <DesignCardInner>
        <TeeThumb width={150} label={`${d.title} design`} c1={d.c1} c2={d.c2} />
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
          <StatusPill $tone={tone(d.status)}>{d.status}</StatusPill>
          <Pill $bg="#FFF4D6" $color="#8A5A00">{d.badge}</Pill>
        </div>
        <strong style={{ fontSize: 15 }}>{d.title}</strong>
        <Note>{d.theme} · {d.price}</Note>
        {d.placedAt && <Note>{date(d.placedAt)}</Note>}
      </DesignCardInner>
    </Card>
  );
}

/* --------------------------------------------------------- main screen */

export function CreatorHubScreen({
  user,
  context,
  earnings,
}: {
  user: { name?: string | null; email?: string | null };
  context: CreatorContext;
  earnings: CreatorEarnings;
}) {
  const { profile, designs } = context;
  const lifetimeSales = earnings.shirtsSold;
  const level = levelForSales(lifetimeSales);
  const next = nextLevel(lifetimeSales);

  return (
    <>
      <SiteHeader active={routes.creator} showCta={false} />

      <Head>
        <div>
          <H1>Creator hub</H1>
          <Body $size="15px" $color="#5C5775" style={{ marginTop: 8 }}>
            Signed in as {user.name || user.email}
          </Body>
        </div>
        {profile?.status === 'approved' && (
          <PrimaryButton as={Link} href={routes.creatorStore(profile.handle)} style={{ textDecoration: 'none', minHeight: 44 }}>
            View your storefront
          </PrimaryButton>
        )}
      </Head>

      <Layout>
        {!profile && <ApplicationForm />}

        {profile && profile.status === 'pending' && (
          <Card>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <H3 as="h2" $size="20px">Application under review</H3>
              <StatusPill $tone="wait">pending</StatusPill>
            </div>
            <Body $size="14px">
              Thanks, {profile.displayName}. Your handle <strong>{profile.handle}</strong> is reserved
              while the MorphTees team reviews your application. You can submit designs once you are
              approved.
            </Body>
          </Card>
        )}

        {profile && (profile.status === 'rejected' || profile.status === 'suspended') && (
          <Card>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
              <H3 as="h2" $size="20px">Creator access {profile.status}</H3>
              <StatusPill $tone="no">{profile.status}</StatusPill>
            </div>
            <Body $size="14px">
              Please <Link href={routes.support}>contact support</Link> if you think this is a mistake.
            </Body>
          </Card>
        )}

        {profile && profile.status === 'approved' && (
          <>
            <Card $bg="#0B0A1F">
              <div style={{ color: '#fff', display: 'flex', flexWrap: 'wrap', gap: 24, justifyContent: 'space-between' }}>
                <div style={{ minWidth: 160 }}>
                  <Note style={{ color: '#C9C4E6' }}>Commission level</Note>
                  <div style={{ fontSize: 28, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
                    {level.name} · {rateLabel(level.rate)}
                  </div>
                  <Note style={{ color: '#C9C4E6', marginTop: 4 }}>
                    {next
                      ? `${(next.minSales - lifetimeSales).toLocaleString()} more sales to ${next.name} (${rateLabel(next.rate)})`
                      : 'Top level reached'}
                  </Note>
                </div>
                <div style={{ minWidth: 120 }}>
                  <Note style={{ color: '#C9C4E6' }}>Lifetime earnings</Note>
                  <div style={{ fontSize: 28, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
                    {money(earnings.earningsCents / 100)}
                  </div>
                  <Note style={{ color: '#C9C4E6', marginTop: 4 }}>
                    {lifetimeSales.toLocaleString()} shirt{lifetimeSales === 1 ? '' : 's'} sold
                  </Note>
                </div>
                <div>
                  <Note style={{ color: '#C9C4E6' }}>Your storefront</Note>
                  <Link href={routes.creatorStore(profile.handle)} style={{ color: '#FFC425', fontWeight: 600 }}>
                    /creators/{profile.handle}
                  </Link>
                </div>
              </div>
            </Card>

            {earnings.recent.length > 0 && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <H3 as="h2" $size="18px">Recent sales</H3>
                {earnings.recent.map((s) => (
                  <Card key={s.reference} $pad="12px 16px">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span><strong>{s.designTitle}</strong> · {money(s.amount / 100)}</span>
                      <span style={{ color: '#1F7A5A', fontWeight: 600 }}>
                        +{money(s.commission / 100)} commission ({rateLabel(s.rate)})
                      </span>
                    </div>
                    {s.placedAt && <Note style={{ marginTop: 2 }}>{date(s.placedAt)}</Note>}
                  </Card>
                ))}
                <Note>
                  Earnings are tracked here. Payouts (weekly, $25 minimum) roll out with Stripe Connect
                  in a later phase; figures shown are proposed program terms.
                </Note>
              </section>
            )}

            <DesignForm />

            <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <H3 as="h2" $size="18px">
                Your designs <Note as="span" style={{ fontWeight: 400 }}>({designs.length})</Note>
              </H3>
              {designs.length === 0 ? (
                <Note>No designs yet. Submit your first one above.</Note>
              ) : (
                <Grid $cols={4} $tablet={3} $mobile={2} $gap="16px">
                  {designs.map((d) => (
                    <DesignCard key={d.reference} d={d} />
                  ))}
                </Grid>
              )}
            </section>
          </>
        )}
      </Layout>

      <SiteFooter />
    </>
  );
}
