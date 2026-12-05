'use client';

import Link from 'next/link';
import { useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Body, H1, Note, OutlineButton, Input, Select } from '@/components/ui/primitives';
import { routes } from '@/data/site';
import type { AdminProduct } from '@/lib/admin-shared';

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
  gap: 12px;

  ${mq.tablet} {
    padding: 16px 28px 48px;
  }
`;

const Card = styled.form`
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 14px;
  padding: 14px 16px;
  background: ${({ theme }) => theme.colors.surface};
  display: flex;
  flex-wrap: wrap;
  gap: 12px 18px;
  align-items: flex-end;
`;

const Field = styled.label`
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 13px;
  color: #5c5775;

  input,
  select {
    min-height: 44px;
  }
`;

const Name = styled.div`
  flex: 1 1 240px;
  min-width: 0;

  strong {
    font-family: ${({ theme }) => theme.fonts.heading};
    display: block;
  }
`;

const Check = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  min-height: 44px;

  input {
    width: 20px;
    height: 20px;
  }
`;

const AVAILABILITY = ['In stock', 'Pre-order'];

function ProductRow({ product }: { product: AdminProduct }) {
  const [price, setPrice] = useState(product.price);
  const [availability, setAvailability] = useState(product.availability);
  const [featured, setFeatured] = useState(product.featured);
  const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setState('saving');
    setMessage('');
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ price, availability, featured }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState('error');
        setMessage(data.error || 'Could not save.');
        return;
      }
      setState('saved');
    } catch {
      setState('error');
      setMessage('Network error.');
    }
  }

  return (
    <Card onSubmit={save}>
      <Name>
        <strong>{product.name}</strong>
        <Note style={{ marginTop: 2 }}>{product.theme}</Note>
      </Name>

      <Field>
        Price (proposed retail)
        <Input value={price} onChange={(e) => setPrice(e.target.value)} style={{ width: 120 }} />
      </Field>

      <Field>
        Availability
        <Select value={availability} onChange={(e) => setAvailability(e.target.value)}>
          {AVAILABILITY.map((a) => (
            <option key={a} value={a}>
              {a}
            </option>
          ))}
        </Select>
      </Field>

      <Check>
        <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
        Featured
      </Check>

      <OutlineButton type="submit" disabled={state === 'saving'} style={{ minHeight: 44 }}>
        {state === 'saving' ? 'Saving…' : 'Save'}
      </OutlineButton>

      {state === 'saved' && <Note style={{ color: '#2b8a3e' }}>Saved</Note>}
      {state === 'error' && <Note style={{ color: '#c92a2a' }}>{message}</Note>}
    </Card>
  );
}

export function AdminCatalogScreen({ products }: { products: AdminProduct[] }) {
  return (
    <>
      <SiteHeader active={routes.admin} showCta={false} />

      <Head>
        <div>
          <H1>Catalog</H1>
          <Body $size="15px" $color="#5C5775" style={{ marginTop: 8 }}>
            Prices shown are proposed retail — sizes and final pricing are still confirmed by email.
          </Body>
        </div>
        <OutlineButton as={Link} href={routes.admin} style={{ minHeight: 44, textDecoration: 'none' }}>
          Back to admin
        </OutlineButton>
      </Head>

      <Layout>
        {products.map((p) => (
          <ProductRow key={p.slug} product={p} />
        ))}
      </Layout>

      <SiteFooter />
    </>
  );
}
