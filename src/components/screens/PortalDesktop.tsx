'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import styled from 'styled-components';
import { mq } from '@/styles/theme';
import { ease, shimmer } from '@/styles/motion';
import { TEE_SILHOUETTE } from '@/components/art/TeeArt';
import { Body, H2, H3, Note, PrimaryButton, SolarButton } from '@/components/ui/primitives';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { prompts, routes } from '@/data/site';
import { submitDesignRequest } from '@/lib/client/requests';
import { startPlanCheckout } from '@/lib/client/checkout';
import type { PlanId } from '@/lib/plans';

type Stage = 'empty' | 'loading' | 'ready';

const STEPS = ['Describe', 'Generate', 'Preview on tee', 'Save or send'];

const PLANS: {
  id: PlanId;
  name: string;
  body: string;
  price: string;
  tag: string;
  tagBg: string;
  tagColor: string;
  border: string;
}[] = [
  { id: 'ai-pack', name: 'AI Design Pack', body: 'Three AI-generated designs.', price: '$10', tag: 'AI GENERATED', tagBg: '#2E7BFF', tagColor: '#FFFFFF', border: '#38326B' },
  { id: 'ai-unlimited', name: 'Unlimited AI Designs', body: 'Unlimited AI-generated design creations.', price: '$24.99', tag: 'AI GENERATED', tagBg: '#2E7BFF', tagColor: '#FFFFFF', border: '#38326B' },
  { id: 'human-text', name: 'Text-to-Human Design', body: 'A designer draws from your written idea.', price: '$20', tag: 'HUMAN DESIGNER', tagBg: '#FFC425', tagColor: '#1A1730', border: '#5A4FA8' },
  { id: 'human-pro', name: 'Professional Design Package', body: 'Ten professionally created concepts.', price: '$100', tag: 'HUMAN DESIGNER', tagBg: '#FFC425', tagColor: '#1A1730', border: '#5A4FA8' },
];

const strokeFor = (n: number) => (n === 1 ? 5 : n === 3 ? 2.5 : 3.5);

/* ------------------------------------------------------------- styled */

const Shell = styled.div`
  background: ${({ theme }) => theme.colors.navy};
  color: ${({ theme }) => theme.colors.white};
  min-height: 100vh;

  a {
    color: #c4b5fd;
  }
`;






const Head = styled.section`
  padding: 48px var(--gutter) 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  align-items: flex-end;
  justify-content: space-between;

  h1 {
    font-size: 44px;
    letter-spacing: -1.2px;
  }

  ${mq.tablet} {
    padding: 32px 28px 20px;
    h1 {
      font-size: 32px;
    }
  }
`;

const Progress = styled.ol`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

const Step = styled.li<{ $active: boolean }>`
  padding: 11px 16px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $active, theme }) => ($active ? theme.colors.solar : 'transparent')};
  color: ${({ $active, theme }) => ($active ? theme.colors.ink : theme.colors.lavender)};
  border: 1px solid ${({ $active, theme }) => ($active ? theme.colors.solar : '#3A3560')};
  font-size: 14px;
  font-weight: 600;
`;

const Layout = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  padding: 16px var(--gutter) 56px;
  align-items: flex-start;

  ${mq.tablet} {
    padding: 12px 28px 40px;
  }
`;

const Panel = styled.section`
  background: ${({ theme }) => theme.colors.deepPanel};
  border: 1px solid ${({ theme }) => theme.colors.darkBorder};
  border-radius: 22px;
  padding: 26px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
`;

const FormPanel = styled(Panel)`
  flex: 1 1 360px;
  max-width: 420px;

  ${mq.tablet} {
    max-width: none;
  }
`;

const Results = styled.section`
  flex: 999 1 560px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const DarkTextArea = styled.textarea`
  width: 100%;
  padding: 14px;
  border-radius: 14px;
  border: 1px solid #38326b;
  background: #0e0b2c;
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  font-family: ${({ theme }) => theme.fonts.body};
  line-height: 1.5;
  resize: vertical;
`;

const DarkSelect = styled.select`
  width: 100%;
  padding: 13px 14px;
  border-radius: 12px;
  border: 1px solid #38326b;
  background: #0e0b2c;
  color: ${({ theme }) => theme.colors.white};
  font-size: 15px;
  min-height: 44px;
`;

const Toggle = styled.button<{ $on: boolean }>`
  min-height: 44px;
  padding: 10px 15px;
  border-radius: ${({ theme }) => theme.radii.pill};
  border: 1px solid ${({ $on, theme }) => ($on ? theme.colors.white : '#3A3560')};
  background: ${({ $on, theme }) => ($on ? theme.colors.white : 'transparent')};
  color: ${({ $on, theme }) => ($on ? theme.colors.ink : theme.colors.lavender)};
  font-size: 14px;
  font-weight: 500;
`;

const WeightToggle = styled(Toggle)`
  flex: 1 1 0;
  border-radius: 12px;
  padding: 11px;
`;

const FieldLabel = styled.label`
  display: block;
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
`;

const GroupTitle = styled.h2`
  font-size: 14px;
  margin-bottom: 10px;
`;

const StageHead = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
`;

const GhostButton = styled.button`
  min-height: 44px;
  padding: 0 18px;
  border-radius: 12px;
  border: 1px solid #3a3560;
  background: transparent;
  color: ${({ theme }) => theme.colors.white};
  font-size: 14px;
  font-weight: 600;
`;

const EmptyBox = styled.div`
  border: 1px dashed #38326b;
  border-radius: 18px;
  padding: 56px 32px;
  text-align: center;
  color: #8f89b8;
`;

const ConceptGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;

  ${mq.tablet} {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

/**
 * The waiting state moves, so a generating portal reads as working rather than
 * stalled. One pass of light travels the placeholder, on the same warm colour
 * as the sunlight elsewhere on the site.
 */
const Skeleton = styled.div`
  aspect-ratio: 3 / 4;
  border-radius: 16px;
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

  &:nth-child(2) { animation-delay: 160ms; }
  &:nth-child(3) { animation-delay: 320ms; }
  &:nth-child(4) { animation-delay: 480ms; }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const ConceptButton = styled.button<{ $picked: boolean }>`
  padding: 0;
  border: 2px solid ${({ $picked, theme }) => ($picked ? theme.colors.solar : theme.colors.darkBorder)};
  border-radius: 16px;
  background: ${({ theme }) => theme.colors.white};
  overflow: hidden;
  display: flex;
  flex-direction: column;
`;

const ConceptLabel = styled.span<{ $picked: boolean }>`
  display: block;
  width: 100%;
  padding: 10px 12px;
  background: ${({ $picked, theme }) => ($picked ? theme.colors.solar : theme.colors.surface)};
  color: ${({ theme }) => theme.colors.ink};
  font-size: 13px;
  font-weight: 600;
  text-align: left;
`;

const SplitRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
`;

const PlanRow = styled.div<{ $border: string }>`
  border: 1px solid ${({ $border }) => $border};
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
  justify-content: space-between;
`;

const PlanTag = styled.span<{ $bg: string; $color: string }>`
  display: inline-block;
  margin-top: 7px;
  padding: 4px 10px;
  border-radius: ${({ theme }) => theme.radii.pill};
  background: ${({ $bg }) => $bg};
  color: ${({ $color }) => $color};
  font-size: 11px;
  font-weight: 600;
`;

const PlanBuy = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  flex: 0 0 auto;
`;

const BuyButton = styled.button`
  min-height: 44px;
  padding: 0 20px;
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

const HumanBand = styled.div`
  background: #1b1448;
  border: 1px solid #38326b;
  border-radius: 22px;
  padding: 24px;
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  align-items: center;
  justify-content: space-between;
`;

const WhiteCta = styled(Link)`
  min-height: 48px;
  display: flex;
  align-items: center;
  padding: 0 24px;
  border-radius: 12px;
  background: ${({ theme }) => theme.colors.white};
  color: ${({ theme }) => theme.colors.ink} !important;
  font-size: 15px;
  font-weight: 600;
  text-decoration: none;
`;

function ConceptArt({ stroke }: { stroke: number }) {
  return (
    <svg viewBox="0 0 200 240" width="100%" height={200} role="img" aria-label={`Line-art concept, ${stroke > 4 ? 'chunky' : stroke < 3 ? 'fine' : 'medium'} line weight`}>
      <rect x={0} y={0} width={200} height={240} fill="#FFFFFF" />
      <g fill="none" stroke="#1A1730" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={100} cy={96} r={38} />
        <path d="M62 150 q38 -28 76 0 q-38 36 -76 0 z" />
        <path d="M150 54 l6 12 l12 6 l-12 6 l-6 12 l-6 -12 l-12 -6 l12 -6 z" />
        <path d="M42 62 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4 z" />
        <path d="M70 196 h60" />
      </g>
    </svg>
  );
}

function TeePreview({ stroke }: { stroke: number }) {
  return (
    <svg viewBox="0 0 240 262" width={220} height={240} role="img" aria-label="Selected concept previewed on a white tee">
      <path d={TEE_SILHOUETTE} fill="#FFFFFF" stroke="#D6D2EC" strokeWidth={2} />
      <g fill="none" stroke="#1A1730" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
        <circle cx={120} cy={130} r={34} />
        <path d="M86 182 q34 -26 68 0 q-34 32 -68 0 z" />
        <path d="M164 92 l5 10 l10 5 l-10 5 l-5 10 l-5 -10 l-10 -5 l10 -5 z" />
      </g>
    </svg>
  );
}

export function PortalDesktop() {
  const [stage, setStage] = useState<Stage>('ready');
  const [theme, setTheme] = useState('Fantasy');
  const [weight, setWeight] = useState('Medium');
  const [picked, setPicked] = useState(1);
  const promptRef = useRef<HTMLTextAreaElement>(null);
  const teeStyleRef = useRef<HTMLSelectElement>(null);
  const [savedRef, setSavedRef] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buying, setBuying] = useState<PlanId | null>(null);
  const [planError, setPlanError] = useState<string | null>(null);

  // Buy a design-service plan: start Stripe checkout, which redirects the page.
  async function buyPlan(id: PlanId) {
    setPlanError(null);
    setBuying(id);
    const result = await startPlanCheckout(id);
    if (!result.ok) {
      setBuying(null);
      setPlanError(result.error);
    }
  }

  // Persist the brief. The portal does not run a generator, so this captures
  // what the customer described (a real lead) and moves to the preview state.
  async function generate(savedConcept = '') {
    setError(null);
    setStage('loading');
    const result = await submitDesignRequest({
      prompt: promptRef.current?.value ?? '',
      theme,
      lineWeight: weight,
      teeStyle: teeStyleRef.current?.value ?? '',
      savedConcept,
    });
    setStage('ready');
    if (result.ok) setSavedRef(result.reference);
    else setError(result.error);
  }

  const activeStep = stage === 'ready' ? 2 : stage === 'loading' ? 1 : 0;
  const stageTitle =
    stage === 'ready' ? 'Your concepts' : stage === 'loading' ? 'Generating concepts' : 'Design preview';

  return (
    <>
      <SiteHeader active={routes.portal} showCta={false} />

      <Shell>
        <Head>
        <div style={{ flex: '1 1 520px', minWidth: 0 }}>
          <h1>AI Creation Portal</h1>
          <Body $size="17px" $color="#C9C4E6" style={{ marginTop: 12, maxWidth: 660 }}>
            Describe the artwork you want. We turn it into clean, colorable line art, preview it on a
            tee, and hand it to printing — or to a human designer if you would rather have one draw
            it.
          </Body>
        </div>
        <Progress>
          {STEPS.map((label, i) => (
            <Step key={label} $active={i === activeStep}>
              {i + 1} · {label}
            </Step>
          ))}
        </Progress>
      </Head>

      <Layout>
        <FormPanel>
          <div>
            <FieldLabel htmlFor="prompt">1 · Describe your artwork</FieldLabel>
            <DarkTextArea
              id="prompt"
              ref={promptRef}
              rows={4}
              defaultValue="A friendly dragon curled around a crescent moon, reading a book, with stars around it"
            />
            <Note style={{ marginTop: 8, color: '#8F89B8' }}>
              Tip: name the subject, what it is doing, and the mood. Bold shapes color best.
            </Note>
          </div>

          <div>
            <GroupTitle>2 · Pick a theme</GroupTitle>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {prompts.themes.slice(0, 8).map((t) => (
                <Toggle key={t} type="button" aria-pressed={t === theme} $on={t === theme} onClick={() => setTheme(t)}>
                  {t}
                </Toggle>
              ))}
            </div>
          </div>

          <div>
            <GroupTitle>Line weight</GroupTitle>
            <div style={{ display: 'flex', gap: 8 }}>
              {['Chunky', 'Medium', 'Fine'].map((w) => (
                <WeightToggle key={w} type="button" aria-pressed={w === weight} $on={w === weight} onClick={() => setWeight(w)}>
                  {w}
                </WeightToggle>
              ))}
            </div>
          </div>

          <div>
            <GroupTitle as="label" htmlFor="tee-style">
              3 · Choose the tee style
            </GroupTitle>
            <DarkSelect id="tee-style" ref={teeStyleRef}>
              <option>Solar Active Color Art Kit — $69.99</option>
              <option>Classic Color Art Tee — $39.99</option>
              <option>Full Solar Marker Art Tee — $69.99</option>
              <option>Premium Four-Color Solar Art Kit — $79.99</option>
            </DarkSelect>
          </div>

          <PrimaryButton
            type="button"
            onClick={() => generate()}
            disabled={stage === 'loading'}
            style={{ minHeight: 52, borderRadius: 14, opacity: stage === 'loading' ? 0.7 : 1 }}
          >
            {stage === 'loading' ? 'Generating…' : 'Generate four concepts'}
          </PrimaryButton>
          <Note style={{ color: '#7A739E' }}>
            Frontend prototype. No generation service is connected in this design — your brief is
            saved so a designer or a connected pipeline can pick it up.
          </Note>
          {savedRef && (
            <Note style={{ color: '#7FE6B5' }}>Brief saved · reference {savedRef}</Note>
          )}
          {error && <Note style={{ color: '#FF9AC1' }}>{error}</Note>}
        </FormPanel>

        <Results>
          <Panel>
            <div>
              <StageHead>
                <H2 style={{ fontSize: 22 }}>{stageTitle}</H2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 9 }}>
                  <GhostButton type="button" onClick={() => generate()}>
                    Regenerate
                  </GhostButton>
                  <GhostButton
                    type="button"
                    onClick={() => {
                      setStage('empty');
                      setSavedRef(null);
                    }}
                  >
                    Clear
                  </GhostButton>
                </div>
              </StageHead>

              {stage === 'empty' && (
                <EmptyBox>
                  <p style={{ margin: '0 0 8px', fontSize: 17, fontWeight: 600, color: '#C9C4E6' }}>
                    Nothing generated yet
                  </p>
                  <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6 }}>
                    Write a description on the left and press Generate. You will get four line-art
                    concepts to compare.
                  </p>
                </EmptyBox>
              )}

              {stage === 'loading' && (
                <>
                  <ConceptGrid aria-hidden="true">
                    {[1, 2, 3, 4].map((n) => (
                      <Skeleton key={n} />
                    ))}
                  </ConceptGrid>
                  <Body $size="15px" $color="#C9C4E6" style={{ marginTop: 16 }} role="status">
                    Drawing four concepts…
                  </Body>
                </>
              )}

              {stage === 'ready' && (
                <ConceptGrid>
                  {[1, 2, 3, 4].map((n) => (
                    <ConceptButton
                      key={n}
                      type="button"
                      aria-pressed={n === picked}
                      $picked={n === picked}
                      onClick={() => setPicked(n)}
                    >
                      <ConceptArt stroke={strokeFor(n)} />
                      <ConceptLabel $picked={n === picked}>
                        {n === picked ? `Concept ${n} · selected` : `Concept ${n}`}
                      </ConceptLabel>
                    </ConceptButton>
                  ))}
                </ConceptGrid>
              )}
            </div>
          </Panel>

          <SplitRow>
            <Panel style={{ flex: '1 1 300px' }}>
              <div>
                <H3 as="h2" $size="19px" style={{ marginBottom: 14 }}>
                  Preview on a tee
                </H3>
                <div style={{ borderRadius: 18, background: '#0E0B2C', padding: 20, display: 'flex', justifyContent: 'center' }}>
                  <TeePreview stroke={strokeFor(picked)} />
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
                  <GhostButton
                    type="button"
                    onClick={() => generate(`Concept ${picked}`)}
                    style={{ flex: '1 1 140px', minHeight: 48, fontSize: 15 }}
                  >
                    Save design
                  </GhostButton>
                  <SolarButton
                    as={Link}
                    href={routes.customPrint}
                    style={{ flex: '1 1 160px', minHeight: 48, borderRadius: 12, fontSize: 15 }}
                  >
                    Send to printing
                  </SolarButton>
                </div>
              </div>
            </Panel>

            <Panel style={{ flex: '1 1 300px' }}>
              <div>
                <H3 as="h2" $size="19px" style={{ marginBottom: 6 }}>
                  Design services
                </H3>
                <Body $size="14px" $color="#8F89B8" style={{ marginBottom: 16 }}>
                  Pricing is shown before you buy. AI packs are generated instantly; human packages are
                  drawn by our designers.
                </Body>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {PLANS.map((p) => (
                    <PlanRow key={p.name} $border={p.border}>
                      <div style={{ flex: '1 1 180px', minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{p.name}</p>
                        <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.5, color: '#9A94C4' }}>{p.body}</p>
                        <PlanTag $bg={p.tagBg} $color={p.tagColor}>
                          {p.tag}
                        </PlanTag>
                      </div>
                      <PlanBuy>
                        <strong style={{ fontSize: 18, fontFamily: "'Space Grotesk', sans-serif" }}>{p.price}</strong>
                        <BuyButton
                          type="button"
                          onClick={() => buyPlan(p.id)}
                          disabled={buying !== null}
                          aria-label={`Buy ${p.name} for ${p.price}`}
                        >
                          {buying === p.id ? 'Starting…' : 'Buy'}
                        </BuyButton>
                      </PlanBuy>
                    </PlanRow>
                  ))}
                </div>
                {planError && <Note style={{ color: '#FF9AC1', marginTop: 12 }}>{planError}</Note>}
              </div>
            </Panel>
          </SplitRow>

          <HumanBand>
            <div style={{ flex: '1 1 400px', minWidth: 0 }}>
              <H3 as="h2" $size="19px">
                Prefer a person to draw it?
              </H3>
              <Body $size="15px" $color="#C9C4E6" style={{ marginTop: 8 }}>
                Send us your idea in your own words with any reference images. A MorphTees designer
                replies with concepts you approve before printing.
              </Body>
            </div>
            <WhiteCta href={routes.support}>Request design assistance</WhiteCta>
          </HumanBand>
        </Results>
      </Layout>
      </Shell>

      <SiteFooter />
    </>
  );
}
