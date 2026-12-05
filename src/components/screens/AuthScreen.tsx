'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { signIn } from 'next-auth/react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { Body, H1, Input, Label, Note, PrimaryButton } from '@/components/ui/primitives';
import { routes } from '@/data/site';

const Wrap = styled.main`
  min-height: 60vh;
  display: flex;
  justify-content: center;
  padding: 56px var(--gutter) 72px;

  ${mq.tablet} {
    padding: 36px 28px 48px;
  }
`;

const Card = styled.section`
  width: 100%;
  max-width: 440px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 34px;
  display: flex;
  flex-direction: column;
  gap: 18px;
  align-self: flex-start;
`;

const Field = styled.div`
  display: flex;
  flex-direction: column;
  gap: 7px;
`;

const Switch = styled(Body)`
  font-size: 14px;
`;

const ErrorNote = styled(Note)`
  color: #b4245c;
`;

export function AuthScreen({ mode }: { mode: 'sign-in' | 'sign-up' }) {
  const router = useRouter();
  const isSignUp = mode === 'sign-up';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    if (isSignUp) {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setSubmitting(false);
        setError(data.error ?? 'Could not create your account.');
        return;
      }
    }

    const result = await signIn('credentials', { redirect: false, email, password });
    setSubmitting(false);

    if (result?.error) {
      setError(isSignUp ? 'Account created, but sign-in failed. Try signing in.' : 'Wrong email or password.');
      return;
    }
    router.push(routes.account);
    router.refresh();
  }

  return (
    <>
      <SiteHeader active={routes.account} showCta={false} />
      <Wrap>
        <Card>
          <H1 style={{ fontSize: 30 }}>{isSignUp ? 'Create your account' : 'Sign in'}</H1>
          <Body $size="15px" $color="#5C5775">
            {isSignUp
              ? 'Keep your pre-orders and saved AI briefs in one place.'
              : 'Welcome back. Sign in to see your pre-orders and saved briefs.'}
          </Body>

          <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {isSignUp && (
              <Field>
                <Label htmlFor="name">Your name</Label>
                <Input
                  id="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </Field>
            )}
            <Field>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </Field>
            <Field>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {isSignUp && <Note>At least 8 characters.</Note>}
            </Field>

            {error && <ErrorNote>{error}</ErrorNote>}

            <PrimaryButton type="submit" disabled={submitting} style={{ minHeight: 50, opacity: submitting ? 0.7 : 1 }}>
              {submitting ? 'Please wait…' : isSignUp ? 'Create account' : 'Sign in'}
            </PrimaryButton>
          </form>

          <Switch>
            {isSignUp ? (
              <>
                Already have an account? <Link href={routes.signIn}>Sign in</Link>
              </>
            ) : (
              <>
                New here? <Link href={routes.signUp}>Create an account</Link>
              </>
            )}
          </Switch>
        </Card>
      </Wrap>
      <SiteFooter />
    </>
  );
}
