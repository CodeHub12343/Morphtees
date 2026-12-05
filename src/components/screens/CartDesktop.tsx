'use client';

import Link from 'next/link';
import { useState, type ChangeEvent } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { TeePhoto } from '@/components/art/TeePhoto';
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
} from '@/components/ui/primitives';
import { money } from '@/data/cart';
import { placeholders, routes } from '@/data/site';
import { cartTotals, removeItem, setQty, useCart } from '@/lib/client/cart-store';
import { itemsToPreorderLines, startPreorderCheckout } from '@/lib/client/checkout';

const Head = styled.section`
  padding: 40px var(--gutter) 20px;

  h1 {
    font-size: 38px;
    letter-spacing: -1px;
  }

  ${mq.tablet} {
    padding: 28px 28px 16px;
    h1 {
      font-size: 30px;
    }
  }
`;

const Steps = styled.ol`
  margin: 16px 0 0;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const Step = styled.li<{ $active: boolean }>`
  padding: 10px 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.white)};
  color: ${({ $active, theme }) => ($active ? theme.colors.white : theme.colors.muted)};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.borderStrong)};
  font-size: 14px;
  font-weight: 600;
`;

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 28px;
  padding: 20px var(--gutter) 64px;
  align-items: flex-start;

  ${mq.tablet} {
    padding: 16px 28px 48px;
  }
`;

const Main = styled.main`
  flex: 999 1 620px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
`;

const Panel = styled.section<{ $bg?: string; $border?: string; $pad?: string }>`
  border: 1px solid ${({ $border, theme }) => $border ?? theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: ${({ $pad }) => $pad ?? '26px'};
  background: ${({ $bg }) => $bg ?? '#FFFFFF'};
  display: flex;
  flex-direction: column;
  gap: 16px;
`;

const Line = styled.article`
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  padding: 22px 0;
  border-bottom: 1px solid #f0eef8;
  align-items: flex-start;
`;

const LineThumb = styled.div<{ $bg: string }>`
  width: 92px;
  height: 106px;
  border-radius: 14px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  flex: 0 0 auto;
`;

const Badge = styled.span<{ $bg: string; $color: string }>`
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 11px;
  font-weight: 600;
`;

const TextButton = styled.button<{ $muted?: boolean }>`
  border: none;
  background: none;
  padding: 0;
  color: ${({ $muted, theme }) => ($muted ? '#8A8299' : theme.colors.violetDeep)};
  font-weight: 600;
  font-size: 14px;
  min-height: 32px;
`;

const Stepper = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid ${({ theme }) => theme.colors.borderStrong};
  border-radius: 12px;
  overflow: hidden;
  flex: 0 0 auto;

  button {
    width: 44px;
    height: 44px;
    border: none;
    background: ${({ theme }) => theme.colors.white};
    font-size: 18px;
  }
  span {
    width: 40px;
    text-align: center;
    font-size: 15px;
    font-weight: 600;
  }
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

const SummaryList = styled.dl`
  margin: 0;
  font-size: 15px;
  line-height: 2;
  color: #4a4466;

  > div {
    display: flex;
    justify-content: space-between;
    gap: 12px;
  }
  dd {
    margin: 0;
    font-weight: 600;
    color: ${({ theme }) => theme.colors.ink};
  }
`;

const TotalRow = styled.div`
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid #dfdbf0;
  display: flex;
  justify-content: space-between;
  align-items: baseline;

  strong {
    font-size: 24px;
    font-family: ${({ theme }) => theme.fonts.heading};
  }
`;

const PaymentBox = styled.div`
  border: 1px dashed #c9c2e6;
  border-radius: 14px;
  padding: 26px;
  text-align: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 15px;
  background: #fbfaff;
`;

export function CartDesktop() {
  const items = useCart();
  const totals = cartTotals(items);
  const preorderCount = items.filter((l) => l.badge === 'PRE-ORDER').length;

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
    // On success the browser is redirected to Stripe; we only get here on error.
    if (!result.ok) {
      setSubmitting(false);
      setError(result.error);
    }
  }

  return (
    <>
      <SiteHeader active={routes.cart} showCta={false} />

      <Head>
        <h1>Your cart</h1>
        <Steps>
          {['1 · Cart', '2 · Details', '3 · Payment', '4 · Confirmation'].map((label, i) => (
            <Step key={label} $active={i === 0}>
              {label}
            </Step>
          ))}
        </Steps>
      </Head>

      <Layout>
        <Main>
          <Panel $pad="8px 24px">
            {items.map((l) => {
              const n = l.qty;
              return (
                <Line key={l.id}>
                  <LineThumb $bg={l.bg}>
                    <TeePhoto slug={l.slug} name={l.name} width={84} />
                  </LineThumb>
                  <div style={{ flex: '1 1 260px', minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <H2 as="h2" style={{ fontSize: 18 }}>
                        {l.name}
                      </H2>
                      <Badge $bg={l.badgeBg} $color={l.badgeColor}>
                        {l.badge}
                      </Badge>
                    </div>
                    <Body $size="14px" style={{ marginTop: 7 }}>
                      {l.style}
                      <br />
                      Size {l.size} · {l.extras}
                    </Body>
                    <div style={{ display: 'flex', gap: 16, marginTop: 10 }}>
                      <TextButton type="button" as={Link} href={routes.product(l.slug)}>
                        Edit options
                      </TextButton>
                      <TextButton type="button" $muted onClick={() => removeItem(l.id)}>
                        Remove
                      </TextButton>
                    </div>
                  </div>
                  <Stepper>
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
                  </Stepper>
                  <strong style={{ flex: '0 0 auto', fontSize: 17, minWidth: 80, textAlign: 'right' }}>
                    {money((l.unit + l.addon) * n)}
                  </strong>
                </Line>
              );
            })}
            {items.length === 0 && (
              <Body $size="15px" style={{ padding: '22px 0' }}>
                Your cart is empty. <Link href={routes.shop}>Browse the 20 designs →</Link>
              </Body>
            )}
            <Body $size="14px" style={{ padding: '18px 0' }}>
              Items marked <strong>Pre-order</strong> ship in a later production run than in-stock
              items. You pay the item subtotal now; we confirm timing, shipping and tax by email.
            </Body>
          </Panel>

          <Panel>
            <H2 style={{ fontSize: 20 }}>Customer information</H2>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="cfirst">First name</Label>
                <Input id="cfirst" type="text" style={{ marginTop: 7 }} value={form.firstName} onChange={bind('firstName')} />
              </div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="clast">Last name</Label>
                <Input id="clast" type="text" style={{ marginTop: 7 }} value={form.lastName} onChange={bind('lastName')} />
              </div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="cmail">Email</Label>
                <Input id="cmail" type="email" style={{ marginTop: 7 }} value={form.email} onChange={bind('email')} />
              </div>
              <div style={{ flex: '1 1 220px', minWidth: 0 }}>
                <Label htmlFor="cphone">Phone</Label>
                <Input id="cphone" type="tel" style={{ marginTop: 7 }} value={form.phone} onChange={bind('phone')} />
              </div>
            </div>
          </Panel>

          <Panel>
            <H2 style={{ fontSize: 20 }}>Shipping address</H2>
            <div>
              <Label htmlFor="addr1">Address</Label>
              <Input id="addr1" type="text" style={{ marginTop: 7 }} value={form.address} onChange={bind('address')} />
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <Label htmlFor="city">City</Label>
                <Input id="city" type="text" style={{ marginTop: 7 }} value={form.city} onChange={bind('city')} />
              </div>
              <div style={{ flex: '1 1 140px', minWidth: 0 }}>
                <Label htmlFor="zip">Postal code</Label>
                <Input id="zip" type="text" style={{ marginTop: 7 }} value={form.postalCode} onChange={bind('postalCode')} />
              </div>
              <div style={{ flex: '1 1 200px', minWidth: 0 }}>
                <Label htmlFor="country">Country</Label>
                <Select id="country" style={{ marginTop: 7 }}>
                  <option>Select a country</option>
                </Select>
              </div>
            </div>
            <Note>
              Shipping methods and rates appear here once they are confirmed. {placeholders.shipping}
            </Note>
          </Panel>

          <Panel $pad="26px">
            <H2 style={{ fontSize: 20 }}>Payment</H2>
            <Body $size="15px">
              You pay the item subtotal now through Stripe. Shipping and tax are confirmed and billed
              separately once your order is finalized.
            </Body>
            <PaymentBox>
              Secure checkout by Stripe. Select &ldquo;Continue&rdquo; and you will be taken to
              Stripe to pay by card.
            </PaymentBox>
            <label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', fontSize: 14, lineHeight: 1.55, color: '#4A4466' }}>
              <input
                type="checkbox"
                checked={ack}
                onChange={(e) => setAck(e.target.checked)}
                style={{ width: 18, height: 18, flex: '0 0 auto', marginTop: 2 }}
              /> I understand
              this order contains pre-order items and that shipping, tax and final timing are
              confirmed by email.
            </label>
            <PrimaryButton
              type="button"
              onClick={payNow}
              disabled={submitting}
              style={{ minHeight: 54, fontSize: 17, opacity: submitting ? 0.7 : 1 }}
            >
              {submitting ? 'Redirecting to Stripe…' : 'Continue to secure payment'}
            </PrimaryButton>
            {error && <Note style={{ color: '#B4245C' }}>{error}</Note>}
          </Panel>
        </Main>

        <Aside>
          <Panel $bg="#F6F5FB">
            <H3 as="h2" $size="19px">
              Order summary
            </H3>
            <SummaryList>
              <div>
                <dt>Items ({totals.units})</dt>
                <dd>{money(totals.itemsTotal)}</dd>
              </div>
              {totals.addonRows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
              <div>
                <dt>Shipping</dt>
                <dd>[CONFIRMED LATER]</dd>
              </div>
              <div>
                <dt>Tax</dt>
                <dd>[CONFIRMED LATER]</dd>
              </div>
            </SummaryList>
            <TotalRow>
              <span style={{ fontSize: 16, fontWeight: 600 }}>Total due today</span>
              <strong>{money(totals.subtotal)}</strong>
            </TotalRow>
            <Note>
              Taxes and shipping are added once confirmed. Totals shown use proposed retail pricing.
            </Note>
          </Panel>

          <Panel>
            <Label htmlFor="promo">Promo code</Label>
            <div style={{ display: 'flex', gap: 10 }}>
              <Input id="promo" type="text" placeholder="Enter code" />
              <OutlineButton type="button" style={{ minHeight: 44, padding: '0 18px', fontSize: 14 }}>
                Apply
              </OutlineButton>
            </div>
          </Panel>

          <Panel $bg="#EDFBF5" $border="#D7EFE2">
            <H3 as="h2" $size="18px">
              After you pay
            </H3>
            <Body $size="14px" $color="#2F5E51">
              We email a receipt with your order reference, the items reserved, and the next steps to
              confirm sizes, shipping and final timing.
              {preorderCount > 0 && ` This order contains ${preorderCount} pre-order item${preorderCount === 1 ? '' : 's'}.`}
            </Body>
            <Link href={routes.shop} style={{ fontSize: 14, fontWeight: 600 }}>
              Continue shopping →
            </Link>
          </Panel>
        </Aside>
      </Layout>

      <SiteFooter />
    </>
  );
}
