'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import styled from 'styled-components';
import { MobileFooter, MobileMenuControl } from '@/components/layout/MobileChrome';
import { ease, shimmer } from '@/styles/motion';
import { TEE_SILHOUETTE } from '@/components/art/TeeArt';
import { Rail } from '@/components/ui/primitives';
import { products } from '@/data/products';
import { routes } from '@/data/site';
import { submitDesignRequest } from '@/lib/client/requests';
import { startPlanCheckout } from '@/lib/client/checkout';
import type { PlanId } from '@/lib/plans';

type Stage = 'loading' | 'ready';

const STEPS = ['Describe', 'Generate', 'Preview', 'Send'];

const PLANS: {
  id: PlanId;
  name: string;
  body: string;
  price: string;
  tag: string;
  tagBg: string;
  tagColor: string;
  bg: string;
  border: string;
}[] = [
  { id: 'ai-pack', name: 'AI Design Pack', body: 'Three AI-generated designs.', price: '$10', tag: 'AI', tagBg: '#2E7BFF', tagColor: '#FFFFFF', bg: '#15123A', border: '#2C2755' },
  { id: 'ai-unlimited', name: 'Unlimited AI Designs', body: 'Unlimited AI creations.', price: '$24.99', tag: 'AI', tagBg: '#2E7BFF', tagColor: '#FFFFFF', bg: '#15123A', border: '#2C2755' },
  { id: 'human-text', name: 'Text-to-Human Design', body: 'A designer draws from your brief.', price: '$20', tag: 'HUMAN', tagBg: '#FFC425', tagColor: '#1A1730', bg: '#1B1448', border: '#5A4FA8' },
  { id: 'human-pro', name: 'Professional Package', body: 'Ten human-designed concepts.', price: '$100', tag: 'HUMAN', tagBg: '#FFC425', tagColor: '#1A1730', bg: '#1B1448', border: '#5A4FA8' },
];

const strokeFor = (n: number) => (n === 1 ? 5 : n === 3 ? 2.5 : 3.5);

const Wrap = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  min-height: 100vh;
  display: flex;
  flex-direction: column;

  a {
    color: #c4b5fd;
  }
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
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background: ${({ theme }) => theme.colors.deepPanel};
  color: ${({ theme }) => theme.colors.white} !important;
  display: flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  font-size: 17px;
`;

const BarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const Title = styled.span`
  font-family: ${({ theme }) => theme.fonts.heading};
  font-weight: 700;
  font-size: 17px;
`;

const Hero = styled.section`
  padding: 4px 18px 18px;

  h1 {
    font-size: 34px;
    line-height: 1.02;
    letter-spacing: -1.1px;
  }
  h1 span {
    color: ${({ theme }) => theme.colors.solar};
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
    background: ${({ $on, theme }) => ($on ? theme.colors.solar : theme.colors.darkBorder)};
    display: block;
  }
  > span:last-child {
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.2px;
    color: ${({ $on, theme }) => ($on ? theme.colors.white : theme.colors.dim)};
  }
`;

const Card = styled.div`
  border-radius: 24px;
  background: ${({ theme }) => theme.colors.deepPanel};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const Label = styled.label`
  font-size: 13px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.lavenderDim};
`;

const Prompt = styled.textarea`
  width: 100%;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: 1px solid #38326b;
  background: #0e0b2c;
  color: ${({ theme }) => theme.colors.white};
  font-size: 16px;
  font-family: ${({ theme }) => theme.fonts.body};
  line-height: 1.45;
  resize: vertical;
`;

const ChipRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
`;

const Chip = styled.button<{ $on: boolean }>`
  flex: 0 0 auto;
  min-height: 44px;
  padding: 0 15px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $on, theme }) => ($on ? theme.colors.white : '#3A3560')};
  background: ${({ $on, theme }) => ($on ? theme.colors.white : 'transparent')};
  color: ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.lavender)};
  font-size: 14px;
  font-weight: 600;
`;

const WeightRow = styled.div`
  display: flex;
  gap: 8px;
`;

const WeightChip = styled(Chip)`
  flex: 1 1 0;
  border-radius: 14px;
  padding: 0 8px;
  font-size: 13px;
`;

const Generate = styled.button`
  min-height: 52px;
  border-radius: ${({ theme }) => theme.radii.lg};
  border: none;
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white};
  font-size: 16px;
  font-weight: 700;
`;

const Section = styled.section`
  padding: 0 18px 18px;
`;

const StageHead = styled.div`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;

  h2 {
    font-size: 20px;
    letter-spacing: -0.4px;
  }
  button {
    border: none;
    background: none;
    padding: 0;
    color: #c4b5fd;
    font-size: 13px;
    font-weight: 600;
  }
`;

const Stage = styled.div`
  border-radius: 24px;
  background: ${({ theme }) => theme.colors.white};
  padding: 16px;
  position: relative;
  display: flex;
  justify-content: center;
`;

const StageBadge = styled.span`
  position: absolute;
  top: 14px;
  left: 14px;
  padding: 6px 12px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 11px;
  font-weight: 700;
`;

const ThumbRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 10px;
`;

const ThumbButton = styled.button<{ $picked: boolean }>`
  flex: 1 1 0;
  padding: 0;
  border: 2px solid ${({ $picked, theme }) => ($picked ? theme.colors.solar : theme.colors.darkBorder)};
  border-radius: ${({ theme }) => theme.radii.lg};
  background: ${({ theme }) => theme.colors.white};
  overflow: hidden;
  min-height: 44px;
`;

const ActionRow = styled.div`
  display: flex;
  gap: 10px;
  margin-top: 14px;

  > * {
    flex: 1 1 0;
    min-height: 50px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 15px;
    font-size: 15px;
    font-weight: 600;
    text-decoration: none;
  }
`;

const SaveButton = styled.button`
  border: 1px solid #3a3560;
  background: transparent;
  color: ${({ theme }) => theme.colors.white};
`;

const PrintLink = styled(Link)`
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink} !important;
  font-weight: 700;
`;

/** The waiting state moves, so a generating portal reads as working. */
const SkeletonBig = styled.div`
  border-radius: 24px;
  background: ${({ theme }) => theme.colors.deepPanel};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  height: 290px;
  background-image: linear-gradient(
    100deg,
    rgba(255, 196, 37, 0) 38%,
    rgba(255, 196, 37, 0.14) 50%,
    rgba(255, 196, 37, 0) 62%
  );
  background-size: 220% 100%;
  animation: ${shimmer} 1.6s ${ease.light} infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const SkeletonThumb = styled.div`
  flex: 1 1 0;
  aspect-ratio: 3 / 4;
  border-radius: 14px;
  background: #1e1a4c;
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  background-image: linear-gradient(
    100deg,
    rgba(255, 196, 37, 0) 38%,
    rgba(255, 196, 37, 0.14) 50%,
    rgba(255, 196, 37, 0) 62%
  );
  background-size: 220% 100%;
  animation: ${shimmer} 1.6s ${ease.light} infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }

  &:nth-child(2) { animation-delay: 160ms; }
  &:nth-child(3) { animation-delay: 320ms; }
  &:nth-child(4) { animation-delay: 480ms; }
`;

const PlanCard = styled.div<{ $bg: string; $border: string }>`
  width: 176px;
  border-radius: ${({ theme }) => theme.radii.xl};
  background: ${({ $bg }) => $bg};
  border: 1px solid ${({ $border }) => $border};
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const PlanTag = styled.span<{ $bg: string; $color: string }>`
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.3px;
`;

const PlanBuy = styled.button`
  margin-top: 8px;
  min-height: 44px;
  border-radius: 12px;
  border: none;
  background: ${({ theme }) => theme.colors.solar};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 14px;
  font-weight: 700;

  &:disabled {
    opacity: 0.6;
  }
`;

const HumanLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 14px;
  border-radius: 22px;
  background: #1b1448;
  border: 1px solid #38326b;
  padding: 18px;
  text-decoration: none;
  color: ${({ theme }) => theme.colors.white} !important;
`;

const Bottom = styled.div`
  margin-top: auto;
  position: sticky;
  bottom: 0;
  padding: 12px 18px calc(16px + env(safe-area-inset-bottom, 0px));
  background: ${({ theme }) => theme.colors.navy};
  border-top: 1px solid #241f4a;
  display: flex;
  gap: 10px;
  align-items: center;
`;

const BottomCta = styled(Link)`
  flex: 1 1 0;
  min-height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 15px;
  background: ${({ theme }) => theme.colors.magenta};
  color: ${({ theme }) => theme.colors.white} !important;
  font-weight: 700;
  font-size: 16px;
  text-decoration: none;
`;

function MiniConcept({ stroke }: { stroke: number }) {
  return (
    <svg viewBox="0 0 120 150" width="100%" height={84} role="img" aria-label={`Line-art concept, ${stroke > 4 ? 'chunky' : stroke < 3 ? 'fine' : 'medium'} line weight`}>
      <rect x={0} y={0} width={120} height={150} fill="#FFFFFF" />
      <g fill="none" stroke="#1A1730" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={60} cy={56} r={23} />
        <path d="M34 96 q26 -20 52 0 q-26 24 -52 0 z" />
      </g>
    </svg>
  );
}

function TeePreview({ stroke }: { stroke: number }) {
  return (
    <svg viewBox="0 0 240 262" width={250} height={273} role="img" aria-label="Selected concept previewed on a white tee">
      <path d={TEE_SILHOUETTE} fill="#FFFFFF" stroke="#D6D2EC" strokeWidth={2} />
      <g fill="none" stroke="#1A1730" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={120} cy={126} r={34} />
        <path d="M84 180 q36 -28 72 0 q-36 34 -72 0 z" />
        <path d="M166 90 l5 10 l10 5 l-10 5 l-5 10 l-5 -10 l-10 -5 l10 -5 z" />
        <path d="M70 100 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4 z" />
      </g>
    </svg>
  );
}

export function PortalMobile() {
  const [stage, setStage] = useState<Stage>('ready');
  const [theme, setTheme] = useState('Fantasy');
  const [weight, setWeight] = useState('Medium');
  const [picked, setPicked] = useState(1);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const [savedRef, setSavedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buying, setBuying] = useState<PlanId | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  async function buyPlan(id: PlanId) {
    setPlanError(null);
    setBuying(id);
    const result = await startPlanCheckout(id);
    if (!result.ok) {
      setBuying(null);
      setPlanError(result.error);
    }
  }

  async function generate(savedConcept = '') {
    setError(null);
    setStage('loading');
    const result = await submitDesignRequest({
      prompt: promptRef.current?.value ?? '',
      theme,
      lineWeight: weight,
      teeStyle: '',
      savedConcept,
    });
    setStage('ready');
    if (result.ok) setSavedRef(result.reference);
    else setError(result.error);
  }

  const activeStep = stage === 'ready' ? 2 : 1;

  return (
    <Wrap>
      <Bar>
        <IconLink href={routes.home} aria-label="Back home">
          ←
        </IconLink>
        <Title>AI Creation Portal</Title>
        <BarRight>
          <MobileMenuControl active={routes.portal} />
          <IconLink href={routes.support} aria-label="Ask a human designer">
            ?
          </IconLink>
        </BarRight>
      </Bar>

      <Hero>
        <h1>
          Describe it.
          <br />
          We draw it.
          <br />
          <span>You color it.</span>
        </h1>
        <Steps>
          {STEPS.map((label, i) => (
            <StepCol key={label} $on={i <= activeStep}>
              <span aria-hidden="true" />
              <span>{label}</span>
            </StepCol>
          ))}
        </Steps>
      </Hero>

      <Section>
        <Card>
          <Label htmlFor="mprompt">Your idea</Label>
          <Prompt
            id="mprompt"
            ref={promptRef}
            rows={3}
            defaultValue="A friendly dragon curled around a crescent moon, reading a book"
          />
          <ChipRow>
            {['Space', 'Wildlife', 'Dinosaurs', 'Fantasy', 'Ocean', 'Robots'].map((t) => (
              <Chip key={t} type="button" aria-pressed={t === theme} $on={t === theme} onClick={() => setTheme(t)}>
                {t}
              </Chip>
            ))}
          </ChipRow>
          <WeightRow>
            {['Chunky lines', 'Medium', 'Fine detail'].map((w) => (
              <WeightChip key={w} type="button" aria-pressed={w === weight} $on={w === weight} onClick={() => setWeight(w)}>
                {w}
              </WeightChip>
            ))}
          </WeightRow>
          <Generate type="button" onClick={() => generate()} disabled={stage === 'loading'}>
            {stage === 'loading' ? 'Generating…' : 'Generate four concepts'}
          </Generate>
          {savedRef && (
            <p style={{ margin: '10px 0 0', fontSize: 13, color: '#1F7A5A', fontWeight: 600 }}>
              Brief saved · reference {savedRef}
            </p>
          )}
          {error && <p style={{ margin: '10px 0 0', fontSize: 13, color: '#B4245C' }}>{error}</p>}
        </Card>
      </Section>

      <Section>
        <StageHead>
          <h2>{stage === 'loading' ? 'Working on it' : 'Your concepts'}</h2>
          <button type="button" onClick={() => generate()}>
            Regenerate
          </button>
        </StageHead>

        {stage === 'loading' ? (
          <div>
            <SkeletonBig aria-hidden="true" />
            <ThumbRow aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <SkeletonThumb key={n} />
              ))}
            </ThumbRow>
            <p style={{ margin: '14px 0 0', fontSize: 14, color: '#A9A2D0' }} role="status">
              Drawing four concepts…
            </p>
          </div>
        ) : (
          <div>
            <Stage>
              <StageBadge>CONCEPT {picked}</StageBadge>
              <TeePreview stroke={strokeFor(picked)} />
            </Stage>
            <ThumbRow>
              {[1, 2, 3, 4].map((n) => (
                <ThumbButton
                  key={n}
                  type="button"
                  aria-label={`Select concept ${n}`}
                  aria-pressed={n === picked}
                  $picked={n === picked}
                  onClick={() => setPicked(n)}
                >
                  <MiniConcept stroke={strokeFor(n)} />
                </ThumbButton>
              ))}
            </ThumbRow>
            <ActionRow>
              <SaveButton type="button" onClick={() => generate(`Concept ${picked}`)}>Save design</SaveButton>
              <PrintLink href={routes.customPrint}>Send to print</PrintLink>
            </ActionRow>
          </div>
        )}
      </Section>

      <Section>
        <h2 style={{ fontSize: 20, letterSpacing: '-0.4px', marginBottom: 4 }}>Design services</h2>
        <p style={{ margin: '0 0 12px', fontSize: 13, lineHeight: 1.5, color: '#8F89B8' }}>
          Pricing is always shown before you buy.
        </p>
        <Rail>
          {PLANS.map((p) => (
            <PlanCard key={p.name} $bg={p.bg} $border={p.border}>
              <PlanTag $bg={p.tagBg} $color={p.tagColor}>
                {p.tag}
              </PlanTag>
              <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15, lineHeight: 1.25 }}>
                {p.name}
              </span>
              <span style={{ fontSize: 12, lineHeight: 1.45, color: '#A9A2D0' }}>{p.body}</span>
              <strong style={{ marginTop: 'auto', fontFamily: "'Space Grotesk', sans-serif", fontSize: 20 }}>
                {p.price}
              </strong>
              <PlanBuy
                type="button"
                onClick={() => buyPlan(p.id)}
                disabled={buying !== null}
                aria-label={`Buy ${p.name} for ${p.price}`}
              >
                {buying === p.id ? 'Starting…' : 'Buy'}
              </PlanBuy>
            </PlanCard>
          ))}
        </Rail>
        {planError && (
          <p style={{ margin: '12px 0 0', fontSize: 13, color: '#FF9AC1' }}>{planError}</p>
        )}
      </Section>

      <Section>
        <HumanLink href={routes.support}>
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
                <path d="M3 20l1.4-4.2A8 8 0 1 1 8.2 19.6z" />
              </g>
            </svg>
          </span>
          <span style={{ flex: '1 1 0', minWidth: 0 }}>
            <span style={{ display: 'block', fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 15 }}>
              Prefer a person to draw it?
            </span>
            <span style={{ display: 'block', marginTop: 4, fontSize: 13, lineHeight: 1.45, color: '#A9A2D0' }}>
              Send your idea and a designer replies with concepts.
            </span>
          </span>
          <span aria-hidden="true" style={{ flex: '0 0 auto', color: '#A9A2D0' }}>
            →
          </span>
        </HumanLink>
        <p style={{ margin: '14px 0 0', fontSize: 12, lineHeight: 1.5, color: '#7A739E' }}>
          Frontend prototype — no generation service is connected in this design.
        </p>
      </Section>

      <div style={{ padding: '24px 18px 0' }}>
        <MobileFooter tone="dark" />
      </div>

      <Bottom>
        <div style={{ flex: '0 0 auto' }}>
          <span style={{ display: 'block', fontSize: 11, color: '#7A739E' }}>Selected</span>
          <strong style={{ display: 'block', fontSize: 14 }}>Concept {picked}</strong>
        </div>
        <BottomCta href={routes.product(products[0].slug)}>Preview on a tee</BottomCta>
      </Bottom>
    </Wrap>
  );
}
