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
  OutlineButton,
  Pill,
  PrimaryButton,
  Select,
  TextArea,
} from '@/components/ui/primitives';
import { routes } from '@/data/site';
import { money } from '@/data/cart';
import { levelForSales, nextLevel, rateLabel } from '@/lib/commission';
import { applyAsCreator, submitDesign, requestPayout } from '@/lib/client/creator';
import { DESIGN_THEMES } from '@/lib/validation/creator';
import { PAYOUT_MIN_CENTS, PAYOUT_SCHEDULE_LABEL, type CreatorBalance, type PayoutView } from '@/lib/payouts';
import { allBadges } from '@/lib/rewards';
import type { ReferralStats } from '@/lib/referrals';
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

function ApplicationForm({ refCode }: { refCode: string }) {
  const router = useRouter();
  const [handle, setHandle] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');
  const [website, setWebsite] = useState('');
  const [instagram, setInstagram] = useState('');
  const [referredBy, setReferredBy] = useState(refCode);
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
      referredBy,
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
      <Field>
        <Label htmlFor="referredBy">Referred by (optional)</Label>
        <Input
          id="referredBy"
          value={referredBy}
          onChange={(e) => setReferredBy(e.target.value)}
          placeholder="creator handle"
          autoCapitalize="none"
          spellCheck={false}
        />
        <Note>If another MorphTees creator referred you, enter their handle.</Note>
      </Field>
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
  const [collaboratorHandle, setCollaboratorHandle] = useState('');
  const [collaboratorSplit, setCollaboratorSplit] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [okRef, setOkRef] = useState<string | null>(null);

  async function submit() {
    setError(null);
    setOkRef(null);
    setBusy(true);
    const result = await submitDesign({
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
    });
    setBusy(false);
    if (result.ok) {
      setOkRef(result.reference);
      setTitle('');
      setBlurb('');
      setDetail('');
      setCollaboratorHandle('');
      setCollaboratorSplit(0);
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
          <Grid2>
            <Field>
              <Label htmlFor="collab">Collaborator (optional)</Label>
              <Input
                id="collab"
                value={collaboratorHandle}
                onChange={(e) => setCollaboratorHandle(e.target.value)}
                placeholder="creator handle"
                autoCapitalize="none"
                spellCheck={false}
              />
            </Field>
            <Field>
              <Label htmlFor="collabSplit">Their share %</Label>
              <Input
                id="collabSplit"
                type="number"
                min={0}
                max={50}
                value={collaboratorSplit}
                onChange={(e) => setCollaboratorSplit(Number(e.target.value))}
              />
            </Field>
          </Grid2>
          <Note>
            Add a collaborator to split this design&apos;s commission with another approved creator
            (up to 50%). They earn their share on every sale, paid from the commission.
          </Note>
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
        {d.collaboratorHandle && <Note>with @{d.collaboratorHandle} · {d.collaboratorSplit}%</Note>}
        {d.placedAt && <Note>{date(d.placedAt)}</Note>}
      </DesignCardInner>
    </Card>
  );
}

/* --------------------------------------------------------- payouts */

function payoutTone(status: string): 'ok' | 'wait' | 'no' {
  if (status === 'paid') return 'ok';
  if (status === 'rejected') return 'no';
  return 'wait';
}

function PayoutsSection({ balance, payouts }: { balance: CreatorBalance; payouts: PayoutView[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function withdraw() {
    setError(null);
    setBusy(true);
    const result = await requestPayout();
    setBusy(false);
    if (result.ok) router.refresh();
    else setError(result.error);
  }

  return (
    <Card $gap="16px">
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <H3 as="h2" $size="20px">Payouts</H3>
        <Note>{PAYOUT_SCHEDULE_LABEL} · ${(PAYOUT_MIN_CENTS / 100).toFixed(0)} minimum</Note>
      </div>

      <Grid2>
        <div>
          <Note>Available to withdraw</Note>
          <div style={{ fontSize: 26, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
            {money(balance.availableCents / 100)}
          </div>
        </div>
        <div>
          <Note>Pending / paid out</Note>
          <div style={{ fontSize: 15, marginTop: 6 }}>
            {money(balance.pendingCents / 100)} pending · {money(balance.paidOutCents / 100)} paid
          </div>
        </div>
      </Grid2>

      <div>
        <PrimaryButton type="button" onClick={withdraw} disabled={busy || !balance.canRequest}>
          {busy ? 'Requesting…' : 'Request payout'}
        </PrimaryButton>
        {!balance.canRequest && balance.pendingCents > 0 && (
          <Note style={{ marginTop: 8 }}>A payout is already in progress.</Note>
        )}
        {!balance.canRequest && balance.pendingCents === 0 && (
          <Note style={{ marginTop: 8 }}>
            Reach {money(PAYOUT_MIN_CENTS / 100)} in available earnings to request a payout.
          </Note>
        )}
        {error && <ErrorNote style={{ marginTop: 8 }}>{error}</ErrorNote>}
      </div>

      {payouts.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Note>History</Note>
          {payouts.map((p) => (
            <div
              key={p.reference}
              style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px', alignItems: 'center', justifyContent: 'space-between' }}
            >
              <span>
                <strong>{money(p.amount / 100)}</strong>{' '}
                <Note as="span">· {p.reference}</Note>
              </span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                {p.processedAt && <Note>{date(p.processedAt)}</Note>}
                <StatusPill $tone={payoutTone(p.status)}>{p.status}</StatusPill>
              </span>
            </div>
          ))}
        </div>
      )}

      <Note>
        Balances are real and tracked here. Transfers are not yet live — payouts are released by the
        MorphTees team pending Stripe Connect onboarding and the final creator agreement. Figures and
        schedule shown are proposed program terms.
      </Note>
    </Card>
  );
}

/* --------------------------------------------------------- badges */

const BadgeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const BadgeChip = styled.span<{ $on: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ theme }) => theme.colors.border};
  background: ${({ $on, theme }) => ($on ? '#FFF7E0' : theme.colors.surface)};
  color: ${({ $on }) => ($on ? '#8A5A00' : '#9B96AE')};
  font-size: 13px;
  font-weight: 600;
  opacity: ${({ $on }) => ($on ? 1 : 0.55)};
`;

function BadgesSection({ shirtsSold, earningsCents, referrals }: { shirtsSold: number; earningsCents: number; referrals: number }) {
  const badges = allBadges({ shirtsSold, earningsCents, referrals });
  const earned = badges.filter((b) => b.earned).length;
  return (
    <Card $gap="12px">
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <H3 as="h2" $size="20px">Rewards</H3>
        <Note>{earned} of {badges.length} earned</Note>
      </div>
      <BadgeRow>
        {badges.map((b) => (
          <BadgeChip key={b.id} $on={b.earned} title={b.description}>
            <span aria-hidden>{b.icon}</span> {b.label}
          </BadgeChip>
        ))}
      </BadgeRow>
      <Note>Badges unlock automatically as you sell and refer. Program terms are proposed.</Note>
    </Card>
  );
}

/* --------------------------------------------------------- referrals */

function ReferralSection({ referrals, handle }: { referrals: ReferralStats; handle: string }) {
  const [copied, setCopied] = useState(false);
  const link = `morphtees.com/creator?ref=${handle}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(`https://${link}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card $gap="14px">
      <div style={{ display: 'flex', gap: 10, alignItems: 'baseline', flexWrap: 'wrap', justifyContent: 'space-between' }}>
        <H3 as="h2" $size="20px">Refer creators</H3>
        <Note>{rateLabel(referrals.rewardRate)} of their commission (proposed)</Note>
      </div>

      <Field>
        <Label htmlFor="reflink">Your referral link</Label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Input id="reflink" readOnly value={link} onFocus={(e) => e.currentTarget.select()} style={{ flex: '1 1 260px' }} />
          <PrimaryButton type="button" onClick={copy} style={{ minHeight: 44 }}>
            {copied ? 'Copied' : 'Copy link'}
          </PrimaryButton>
        </div>
      </Field>

      <Grid2>
        <div>
          <Note>Creators referred</Note>
          <div style={{ fontSize: 24, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>{referrals.count}</div>
        </div>
        <div>
          <Note>Projected referral reward</Note>
          <div style={{ fontSize: 24, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700 }}>
            {money(referrals.projectedRewardCents / 100)}
          </div>
        </div>
      </Grid2>

      {referrals.referred.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <Note>Your referrals</Note>
          {referrals.referred.map((r) => (
            <div key={r.handle} style={{ display: 'flex', gap: '4px 12px', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <span>{r.displayName} <Note as="span">· @{r.handle}</Note></span>
              <span style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <Note>{r.shirtsSold} sold</Note>
                <StatusPill $tone={tone(r.status)}>{r.status}</StatusPill>
              </span>
            </div>
          ))}
        </div>
      )}

      <Note>
        Referral rewards are projected for transparency and are not yet added to your withdrawable
        balance. Rate and terms are proposed program terms.
      </Note>
    </Card>
  );
}

/* --------------------------------------------------------- main screen */

export function CreatorHubScreen({
  user,
  context,
  earnings,
  balance,
  payouts,
  referrals,
  refCode,
}: {
  user: { name?: string | null; email?: string | null };
  context: CreatorContext;
  earnings: CreatorEarnings;
  balance: CreatorBalance;
  payouts: PayoutView[];
  referrals: ReferralStats;
  refCode: string;
}) {
  const { profile, designs } = context;
  const lifetimeSales = earnings.shirtsSold;
  const level = levelForSales(lifetimeSales);
  const next = nextLevel(lifetimeSales);
  const drafts = designs.filter((d) => d.status === 'draft');
  const published = designs.filter((d) => d.status !== 'draft');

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
        {!profile && <ApplicationForm refCode={refCode} />}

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

            <Card $bg="#141033" $gap="10px">
              <div style={{ color: '#fff', display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <H3 as="h2" $size="20px" style={{ color: '#fff' }}>Creator Studio</H3>
                  <Body $size="14px" style={{ color: '#C9C4E6', marginTop: 4, maxWidth: 440 }}>
                    Design in a full editor — live in-sunlight preview, solar colour kits, and
                    print-readiness checks. Save drafts and submit when you are ready.
                  </Body>
                </div>
                <PrimaryButton as={Link} href={routes.studio} style={{ textDecoration: 'none', minHeight: 44 }}>
                  Open Studio
                </PrimaryButton>
              </div>
            </Card>

            {drafts.length > 0 && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <H3 as="h2" $size="18px">
                  Drafts <Note as="span" style={{ fontWeight: 400 }}>({drafts.length})</Note>
                </H3>
                {drafts.map((d) => (
                  <Card key={d.reference} $pad="12px 16px">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 14px', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>
                        <strong>{d.title || 'Untitled design'}</strong>{' '}
                        <Note as="span">· {d.theme} · {d.price}</Note>
                      </span>
                      <OutlineButton as={Link} href={`${routes.studio}?draft=${d.reference}`} style={{ minHeight: 40, textDecoration: 'none' }}>
                        Continue in Studio
                      </OutlineButton>
                    </div>
                  </Card>
                ))}
              </section>
            )}

            {earnings.recent.length > 0 && (
              <section style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <H3 as="h2" $size="18px">Recent sales</H3>
                {earnings.recent.map((s) => (
                  <Card key={s.reference} $pad="12px 16px">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', justifyContent: 'space-between', alignItems: 'baseline' }}>
                      <span>
                        <strong>{s.designTitle}</strong> · {money(s.amount / 100)}
                        {s.role === 'collaborator' && (
                          <Pill $bg="#ECE8FF" $color="#5B21B6" style={{ marginLeft: 8 }}>collab</Pill>
                        )}
                      </span>
                      <span style={{ color: '#1F7A5A', fontWeight: 600 }}>
                        +{money(s.commission / 100)} {s.role === 'collaborator' ? `split (${rateLabel(s.rate)})` : `commission (${rateLabel(s.rate)})`}
                      </span>
                    </div>
                    {s.placedAt && <Note style={{ marginTop: 2 }}>{date(s.placedAt)}</Note>}
                  </Card>
                ))}
              </section>
            )}

            <PayoutsSection balance={balance} payouts={payouts} />

            <BadgesSection
              shirtsSold={earnings.shirtsSold}
              earningsCents={earnings.earningsCents}
              referrals={referrals.count}
            />

            <ReferralSection referrals={referrals} handle={profile.handle} />

            <DesignForm />

            <section style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <H3 as="h2" $size="18px">
                Your designs <Note as="span" style={{ fontWeight: 400 }}>({published.length})</Note>
              </H3>
              {published.length === 0 ? (
                <Note>No submitted designs yet. Submit one above or in the Studio.</Note>
              ) : (
                <Grid $cols={4} $tablet={3} $mobile={2} $gap="16px">
                  {published.map((d) => (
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
