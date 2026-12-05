'use client';

import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import styled from 'styled-components';
import { TeePhoto } from '@/components/art/TeePhoto';
import { MobileFooter } from '@/components/layout/MobileChrome';
import {
  Body,
  H3,
  Input,
  Label,
  Note,
  Rail,
  Select,
  Sheet,
  StickyBar,
} from '@/components/ui/primitives';
import { money } from '@/data/cart';
import { placeholders, routes } from '@/data/site';
import { cartTotals, removeItem, setQty, useCart } from '@/lib/client/cart-store';
import { itemsToPreorderLines, startPreorderCheckout } from '@/lib/client/checkout';

const STEP_HEROES: [string, string][] = [
  ['Your cart', '{units} items ready to color'],
  ['Delivery details', 'Where should the kits go, and who do we email?'],
  ['Payment', 'Pay the item subtotal securely with Stripe.'],
  ['All set', 'Your pre-order is in.'],
];

const CTA_LABELS = [
  'Continue to details',
  'Continue to payment',
  'Pay securely',
  'Back to the shop',
];

const Stage = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  padding: 14px 18px 34px;
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

const RoundButton = styled.button`
  width: 40px;
  height: 40px;
  min-height: 40px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: rgba(255, 255, 255, 0.06);
  color: ${({ theme }) => theme.colors.white};
  font-size: 18px;
`;

const RoundLink = styled(Link)`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: rgba(255, 255, 255, 0.06);
  color: ${({ theme }) => theme.colors.white};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  text-decoration: none;
`;

const StepTitle = styled.span`
  flex: 1 1 auto;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.3px;
  color: ${({ theme }) => theme.colors.lavender};
`;

const Bars = styled.div`
  display: flex;
  gap: 6px;
  margin: 18px 0 20px;
`;

const BarSeg = styled.span<{ $on: boolean }>`
  flex: 1 1 0;
  height: 4px;
  border-radius: 99px;
  background: ${({ $on, theme }) => ($on ? theme.colors.solar : 'rgba(255,255,255,0.18)')};
`;

const HeroLine = styled.h1`
  font-size: 28px;
  line-height: 1.12;
  letter-spacing: -0.8px;
`;

const ItemCard = styled.article`
  display: flex;
  gap: 14px;
  padding: 14px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.white};
`;

const Thumb = styled.div<{ $bg: string }>`
  width: 78px;
  height: 90px;
  flex: 0 0 auto;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
`;

const Chips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 6px;
`;

const MiniChip = styled.span<{ $bg?: string; $color?: string }>`
  padding: 3px 9px;
  border-radius: 99px;
  background: ${({ $bg, theme }) => $bg ?? theme.colors.surfaceAlt};
  color: ${({ $color, theme }) => $color ?? theme.colors.muted};
  font-size: 11px;
  font-weight: 600;
`;

const PillStepper = styled.div`
  display: flex;
  align-items: center;
  gap: 2px;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 99px;
  padding: 2px;

  button {
    width: 32px;
    height: 32px;
    min-height: 32px;
    border: none;
    background: none;
    font-size: 16px;
    border-radius: 50%;
  }
  span {
    min-width: 20px;
    text-align: center;
    font-size: 14px;
    font-weight: 600;
  }
`;

const RemoveButton = styled.button`
  border: none;
  background: none;
  padding: 0;
  color: #8a8299;
  font-size: 13px;
  font-weight: 600;
  min-height: 32px;
`;

const SummaryCard = styled.div`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 20px;
  background: ${({ theme }) => theme.colors.surface};
  padding: 18px;
`;

const SumRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: 10px;
  font-size: 14px;
  color: #4a4466;
  padding: 5px 0;

  strong {
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const DueRow = styled(SumRow)`
  margin-top: 10px;
  padding-top: 12px;
  border-top: 1px solid #dfdbf0;
  font-size: 16px;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    font-size: 20px;
  }
`;

const Notice = styled.p<{ $bg: string; $color: string }>`
  margin: 0;
  padding: 14px 16px;
  border-radius: 16px;
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 13px;
  line-height: 1.55;
`;

const Dashed = styled.div`
  border: 1px dashed #c9c2e6;
  border-radius: 16px;
  padding: 20px;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 13px;
  background: #fbfaff;
`;

const FieldRow = styled.div`
  display: flex;
  gap: 10px;

  > * {
    flex: 1 1 0;
    min-width: 0;
  }
`;

const Tick = styled.div`
  width: 58px;
  height: 58px;
  border-radius: 50%;
  background: #e4fbf0;
  color: #1f7a5a;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 26px;
`;

const CtaButton = styled.button<{ $bg: string }>`
  flex: 1 1 auto;
  min-height: ${({ theme }) => theme.layout.touch};
  border: none;
  border-radius: 99px;
  background: ${({ $bg }) => $bg};
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  font-weight: 700;
`;

const Stack = styled.div<{ $gap?: string }>`
  display: flex;
  flex-direction: column;
  gap: ${({ $gap }) => $gap ?? '14px'};
`;

export function CartMobile() {
  const [step, setStep] = useState(0);
  const items = useCart();

  const { units, itemsTotal, addonRows, subtotal } = cartTotals(items);
  const preorders = items.filter((l) => l.badge === 'PRE-ORDER').length;
  /** Each step is a new screen, so it starts at the top of the flow. */
  const goToStep = (next: number) => {
    setStep(next);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0 });
  };

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
  });
  const [ack, setAck] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bind =
    (k: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [k]: e.target.value }));

  // Start Stripe checkout. On success the browser is redirected to Stripe, so
  // control only returns here on an error.
  async function payNow() {
    setError(null);
    if (items.length === 0) {
      setError('Your cart is empty.');
      return;
    }
    if (!ack) {
      setError('Please confirm you understand the pre-order terms.');
      return;
    }
    setSubmitting(true);
    const result = await startPreorderCheckout({
      lines: itemsToPreorderLines(items),
      contact: {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
      },
      shipping: { address: form.address, city: form.city, postalCode: form.postalCode },
      acknowledged: ack,
    });
    if (!result.ok) {
      setSubmitting(false);
      setError(result.error);
    }
  }

  // The checkout CTA. Step 2 is the commit: redirect to Stripe to pay.
  const handleCta = async () => {
    if (step >= 3) {
      goToStep(0);
      return;
    }
    if (step === 2) {
      await payNow();
      return;
    }
    goToStep(step + 1);
  };

  const headerTitle = step === 3 ? 'Confirmation' : 'Checkout';
  const [heroTitle, heroSubRaw] = STEP_HEROES[step];
  const heroSub = heroSubRaw.replace('{units}', String(units));

  const reviewRows: [string, string][] = [
    ['Items', `${units} across ${items.length} design${items.length === 1 ? '' : 's'}`],
    [
      'Contains pre-order',
      preorders > 0 ? `Yes — ${preorders} item${preorders === 1 ? '' : 's'}` : 'No',
    ],
    ['Shipping', '[CONFIRMED LATER]'],
    ['Payment', 'Paid with card today'],
  ];

  return (
    <>
      <Stage>
        <TopBar>
          <RoundButton
            type="button"
            aria-label="Back a step"
            onClick={() => goToStep(Math.max(0, step - 1))}
          >
            ←
          </RoundButton>
          <StepTitle>{headerTitle}</StepTitle>
          <RoundLink href={routes.shop} aria-label="Keep shopping">
            +
          </RoundLink>
        </TopBar>

        <Bars role="presentation">
          {[0, 1, 2, 3].map((i) => (
            <BarSeg key={i} $on={i <= step} />
          ))}
        </Bars>

        <HeroLine>{heroTitle}</HeroLine>
        <Body $size="14px" $color="#A9A2D0" style={{ marginTop: 8 }}>
          {heroSub}
        </Body>
      </Stage>

      <Sheet>
        {step === 0 && (
          <Stack $gap="16px">
            {items.map((l) => {
              const n = l.qty;
              return (
                <ItemCard key={l.id}>
                  <Thumb $bg={l.bg}>
                    <TeePhoto slug={l.slug} name={l.name} width={72} />
                  </Thumb>
                  <div style={{ flex: '1 1 auto', minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 8,
                        alignItems: 'baseline',
                      }}
                    >
                      <H3 as="h2" $size="16px">
                        {l.name}
                      </H3>
                      <strong style={{ fontSize: 15 }}>{money((l.unit + l.addon) * n)}</strong>
                    </div>
                    <Chips>
                      <MiniChip>{l.shortStyle}</MiniChip>
                      <MiniChip>{l.size}</MiniChip>
                      <MiniChip $bg={l.badgeBg} $color={l.badgeColor}>
                        {l.badge}
                      </MiniChip>
                    </Chips>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 10,
                      }}
                    >
                      <PillStepper>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${l.name}`}
                          onClick={() => setQty(l.id, n - 1)}
                        >
                          −
                        </button>
                        <span aria-live="polite">{n}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${l.name}`}
                          onClick={() => setQty(l.id, n + 1)}
                        >
                          +
                        </button>
                      </PillStepper>
                      <RemoveButton type="button" onClick={() => removeItem(l.id)}>
                        Remove
                      </RemoveButton>
                    </div>
                  </div>
                </ItemCard>
              );
            })}

            {items.length === 0 && (
              <Body $size="14px">
                Nothing in the cart. <Link href={routes.shop}>Browse the designs →</Link>
              </Body>
            )}

            <FieldRow>
              <Input type="text" placeholder="Promo code" aria-label="Promo code" />
              <button
                type="button"
                style={{
                  flex: '0 0 auto',
                  minHeight: 44,
                  padding: '0 18px',
                  borderRadius: 14,
                  border: '1px solid #D6D2EC',
                  background: '#FFFFFF',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                Apply
              </button>
            </FieldRow>

            <SummaryCard>
              <H3 as="h2" $size="16px" style={{ marginBottom: 6 }}>
                Order summary
              </H3>
              <SumRow>
                <span>Items ({units})</span>
                <strong>{money(itemsTotal)}</strong>
              </SumRow>
              {addonRows.map((r) => (
                <SumRow key={r.label}>
                  <span>{r.label}</span>
                  <strong>{r.value}</strong>
                </SumRow>
              ))}
              <SumRow>
                <span>Shipping</span>
                <strong>[CONFIRMED LATER]</strong>
              </SumRow>
              <SumRow>
                <span>Tax</span>
                <strong>[CONFIRMED LATER]</strong>
              </SumRow>
              <DueRow>
                <span>Due today</span>
                <strong>{money(subtotal)}</strong>
              </DueRow>
            </SummaryCard>

            <Notice $bg="#FFF4D6" $color="#7A5A00">
              {preorders > 0
                ? `${preorders} item${preorders === 1 ? '' : 's'} in this order ${
                    preorders === 1 ? 'is' : 'are'
                  } a pre-order. Pre-orders ship in a later production run, and we email you the timing before any charge.`
                : 'Everything here is in stock. We still confirm sizes and final pricing by email before charging.'}
            </Notice>
          </Stack>
        )}

        {step === 1 && (
          <Stack>
            <FieldRow>
              <div>
                <Label htmlFor="mfirst">First name</Label>
                <Input id="mfirst" type="text" style={{ marginTop: 6 }} value={form.firstName} onChange={bind('firstName')} />
              </div>
              <div>
                <Label htmlFor="mlast">Last name</Label>
                <Input id="mlast" type="text" style={{ marginTop: 6 }} value={form.lastName} onChange={bind('lastName')} />
              </div>
            </FieldRow>
            <div>
              <Label htmlFor="mmail">Email</Label>
              <Input id="mmail" type="email" style={{ marginTop: 6 }} value={form.email} onChange={bind('email')} />
            </div>
            <div>
              <Label htmlFor="mphone">Phone</Label>
              <Input id="mphone" type="tel" style={{ marginTop: 6 }} value={form.phone} onChange={bind('phone')} />
            </div>
            <div>
              <Label htmlFor="maddr">Address</Label>
              <Input id="maddr" type="text" style={{ marginTop: 6 }} value={form.address} onChange={bind('address')} />
            </div>
            <FieldRow>
              <div>
                <Label htmlFor="mcity">City</Label>
                <Input id="mcity" type="text" style={{ marginTop: 6 }} value={form.city} onChange={bind('city')} />
              </div>
              <div>
                <Label htmlFor="mzip">Postcode</Label>
                <Input id="mzip" type="text" style={{ marginTop: 6 }} value={form.postalCode} onChange={bind('postalCode')} />
              </div>
            </FieldRow>
            <div>
              <Label htmlFor="mcountry">Country</Label>
              <Select id="mcountry" style={{ marginTop: 6 }}>
                <option>Select a country</option>
              </Select>
            </div>
            <Dashed>{placeholders.shipping}</Dashed>
            <Note>Shipping methods and rates appear here once MorphTees confirms them.</Note>
          </Stack>
        )}

        {step === 2 && (
          <Stack>
            <SummaryCard>
              <H3 as="h2" $size="16px" style={{ marginBottom: 6 }}>
                Review
              </H3>
              {reviewRows.map(([k, v]) => (
                <SumRow key={k}>
                  <span>{k}</span>
                  <strong>{v}</strong>
                </SumRow>
              ))}
              <DueRow>
                <span>Due today</span>
                <strong>{money(subtotal)}</strong>
              </DueRow>
            </SummaryCard>
            <Dashed>Secure checkout by Stripe. Tap “Pay securely” to pay by card on Stripe.</Dashed>
            <label
              style={{
                display: 'flex',
                gap: 10,
                alignItems: 'flex-start',
                fontSize: 13,
                lineHeight: 1.55,
                color: '#4A4466',
              }}
            >
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                style={{ width: 18, height: 18, flex: '0 0 auto', marginTop: 2 }}
              />{' '}
              I understand this order contains pre-order items and that shipping, tax and final
              timing are confirmed by email.
            </label>
            {error && <Notice $bg="#FFE9EF" $color="#B4245C">{error}</Notice>}
            <Note>You pay the item subtotal now. Taxes and shipping are added once confirmed.</Note>
          </Stack>
        )}

        {step === 3 && (
          <Stack>
            <Tick aria-hidden="true">✓</Tick>
            <H3 as="h2" $size="22px">
              Pre-order placed
            </H3>
            <Body $size="14px">
              We emailed the details. Your order reference is {placeholders.orderId}.
            </Body>
            <SummaryCard>
              {reviewRows.map(([k, v]) => (
                <SumRow key={k}>
                  <span>{k}</span>
                  <strong>{v}</strong>
                </SumRow>
              ))}
              <DueRow>
                <span>Paid today</span>
                <strong>{money(subtotal)}</strong>
              </DueRow>
            </SummaryCard>
            <Rail>
              <Link href={routes.shop} style={{ fontSize: 14, fontWeight: 600 }}>
                Keep shopping →
              </Link>
            </Rail>
          </Stack>
        )}
      </Sheet>

      <StickyBar>
        <div style={{ flex: '0 0 auto' }}>
          <Note style={{ margin: 0, fontSize: 11 }}>{step === 3 ? 'Paid today' : 'Due today'}</Note>
          <strong style={{ fontSize: 18 }}>{money(subtotal)}</strong>
        </div>
        <CtaButton
          type="button"
          $bg={step === 2 ? '#1F7A5A' : '#FF2D95'}
          onClick={handleCta}
          disabled={submitting}
          style={{ opacity: submitting ? 0.7 : 1 }}
        >
          {step === 2 && submitting ? 'Redirecting…' : CTA_LABELS[step]}
        </CtaButton>
      </StickyBar>

      {/* the cart has no padded page wrapper, so the footer needs its own gutter */}
      <div style={{ padding: '0 18px' }}>
        <MobileFooter />
      </div>
    </>
  );
}
