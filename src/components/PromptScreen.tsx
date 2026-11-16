// One prompt, shown inside the game world. The question card and the answer bar are there only while a question is
// being answered. After an answer they disappear while the traveller is pushed along; then a verdict card shows an
// icon, a name for the answer and the points; then the next biome slides in and the next question appears.

import {useEffect, useMemo, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {totalDistance} from '../lib/game';
import type {Action, GameState} from '../lib/game';
import {launchProfile, WINDUP_MS} from '../lib/launch';
import {distanceFor} from '../lib/score';
import {reveal, submit as submitSound, tick} from '../lib/sound';
import {isHurry, QUESTION_SECONDS, secondsLeft, timeoutActions} from '../lib/timer';
import {verdictFor} from '../lib/verdict';
import {Meters} from './Meters';
import {PixelIcon} from './PixelIcon';
import {Scene} from './Scene';

const SETTLE_MS = 350; // a breath after landing before the verdict appears
const METRES_PER_PROMPT = 1000; // a perfect answer carries you this far

type Props = {
  state: GameState;
  dispatch: (action: Action) => void;
  biome: Biome;
  isStill: boolean;
  isMuted: boolean;
  hasTimer: boolean;
  onToggleMute: () => void;
  onQuit: () => void;
};

type Phase = 'ask' | 'flying' | 'verdict';

export function PromptScreen({state, dispatch, biome, isStill, isMuted, hasTimer, onToggleMute, onQuit}: Props) {
  const [input, setInput] = useState('');
  const [hop, setHop] = useState(0);
  const [phase, setPhase] = useState<Phase>('ask');
  const world = useRef<HTMLElement>(null);
  const i = state.current;
  const total = state.prompts.length;
  const prompt = state.prompts[i]!;
  const result = state.results[i];
  const pending = state.pending;
  const isLast = i === total - 1;
  const distance = totalDistance(state);
  const richness = Math.min(1, distance / (total * METRES_PER_PROMPT));

  const gain = result ? distanceFor(result.score) : 0;
  const flight = result && result.score > 0 ? launchProfile(result.score / 100).ms : 0;
  const burst = useMemo(
    () => (result ? {id: i + 1, power: result.score / 100, from: distance - gain, gain, goal: total * METRES_PER_PROMPT} : null),
    [i, result], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const verdict = result ? verdictFor(result) : null;

  // An answer was given: hide the question and fly, then show the verdict.
  useEffect(() => {
    if (!result) return;
    if (result.score > 0) reveal(result.score);
    if (isStill) {
      setPhase('verdict');
      return;
    }
    setPhase('flying');
    const id = setTimeout(() => setPhase('verdict'), result.score > 0 ? WINDUP_MS + flight + SETTLE_MS : 600);
    return () => clearTimeout(id);
  }, [result, isStill]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep keyboard focus where the player needs it. The move waits a moment: if it happened at once, the same Enter key
  // press that sent the answer would also press the button that just received focus.
  useEffect(() => {
    const el = world.current;
    if (!el) return;
    const id = setTimeout(() => {
      if (phase === 'verdict' || pending) el.querySelector<HTMLElement>('.mid-card [data-variant="primary"]')?.focus({preventScroll: true});
      else if (phase === 'ask') el.querySelector<HTMLElement>('.mid-bar input')?.focus({preventScroll: true});
    }, 150);
    return () => clearTimeout(id);
  }, [phase, pending]);

  const send = () => {
    if (!input.trim()) return;
    submitSound();
    dispatch({type: 'submit', input});
  };

  const next = () => {
    setInput('');
    dispatch({type: 'next'});
    if (!isLast) setPhase('ask');
  };

  const asking = phase === 'ask' && !result;

  // The clock: 30 seconds from the moment a question appears. At zero the game takes what the player has.
  const [left, setLeft] = useState(QUESTION_SECONDS);
  const latest = useRef({input, hasPending: pending !== null});
  latest.current = {input, hasPending: pending !== null};
  const isTiming = asking && hasTimer;
  useEffect(() => {
    if (!isTiming) return;
    const deadline = performance.now() + QUESTION_SECONDS * 1000;
    let shown = QUESTION_SECONDS;
    setLeft(shown);
    const id = setInterval(() => {
      const now = secondsLeft(deadline, performance.now());
      if (now === shown) return;
      shown = now;
      setLeft(now);
      if (now === 0) {
        clearInterval(id);
        for (const action of timeoutActions(latest.current.hasPending, latest.current.input)) dispatch(action);
      } else if (isHurry(now)) tick(now);
    }, 200);
    return () => clearInterval(id);
  }, [isTiming, i, dispatch]);
  const hurry = isTiming && isHurry(left);

  // Escape goes back from "Did you mean?" to typing.
  useEffect(() => {
    if (!pending) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dispatch({type: 'change'});
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pending, dispatch]);

  return (
    <main className="mid-world" ref={world} data-hurry={hurry || undefined}>
      <Scene biome={biome} richness={richness} isStill={isStill} withTraveller burst={burst} charge={asking && !pending ? Math.min(1, input.length / 10) : 0} hop={hop} />

      <header className="mid-hud">
        <div className="mid-hudcard">
          <span className="mid-kicker">Distance</span>
          <span className="mid-hudvalue">
            <Meters value={distance} isStill={isStill} ms={flight || 900} delay={flight ? WINDUP_MS : 0} />
          </span>
        </div>
        <div className="mid-hudcard mid-progress">
          <span className="mid-segments" aria-hidden="true">
            {state.prompts.map((p, index) => (
              <span key={p.id} data-state={index < i || (index === i && result) ? 'done' : index === i ? 'now' : 'todo'} />
            ))}
          </span>
          <span className="mid-kicker">
            Prompt {i + 1} of {total}
          </span>
        </div>
        <div className="mid-hudright">
          <span className="mid-chip">
            <Button variant="secondary" size="sm" label={isMuted ? 'Sound off' : 'Sound on'} onClick={onToggleMute} />
          </span>
          <span className="mid-chip">
            <Button variant="secondary" size="sm" label="Quit" onClick={onQuit} />
          </span>
        </div>
      </header>

      <div className="mid-track" aria-hidden="true">
        <span className="mid-track-line" />
        {Array.from({length: total + 1}, (_, k) => (
          <span key={k} className="mid-track-tick" style={{left: `${(k / total) * 100}%`}}>
            {k === 0 ? '0' : `${k}k`}
          </span>
        ))}
        <span
          className="mid-track-dot"
          style={{left: `${Math.min(100, (distance / (total * METRES_PER_PROMPT)) * 100)}%`, transitionDuration: `${flight || 900}ms`, transitionDelay: `${flight ? WINDUP_MS : 0}ms`}}
        >
          <span className="mid-track-you">YOU</span>
        </span>
      </div>

      {asking && (
        <section className="mid-card" data-pop aria-label="Question">
          <VStack gap={4} align="start">
            {isTiming && (
              <div className="mid-timer" data-hurry={hurry || undefined}>
                <span className="mid-timer-track" aria-hidden="true">
                  <span className="mid-timer-fill" style={{width: `${(left / QUESTION_SECONDS) * 100}%`}} />
                </span>
                <span className="mid-timer-number" key={hurry ? left : 'calm'} aria-hidden="true">
                  {left}
                </span>
                <span className="mid-sr" role="status">
                  {left === 10 ? '10 seconds left' : ''}
                </span>
              </div>
            )}
            <span className="mid-kicker">{biome.name}</span>
            <h1 className="mid-prompt">{prompt.text}</h1>
            {!pending && (
              <Text color="secondary" type="supporting">
                ▶ the answer in the middle flies furthest ▶
              </Text>
            )}
            {pending && (
              <VStack gap={4} align="start" width="100%">
                <Text type="large" aria-live="polite">
                  {pending.match.kind === 'close'
                    ? `Did you mean "${pending.match.name}"?`
                    : `"${pending.input}" is not on our list, so it counts as niche. Keep it?`}
                </Text>
                <HStack gap={3}>
                  <Button variant="primary" size="lg" label={pending.match.kind === 'close' ? 'Yes, that one' : 'Keep it'} onClick={() => dispatch({type: 'confirm'})} />
                  <Button variant="secondary" size="lg" label="Change it" onClick={() => dispatch({type: 'change'})} />
                </HStack>
              </VStack>
            )}
          </VStack>
        </section>
      )}

      {asking && !pending && (
        <div className="mid-bar" data-pop>
          <TextInput label="Your answer" isLabelHidden value={input} onChange={(v) => { setInput(v); setHop((n) => n + 1); }} onEnter={send} size="lg" placeholder="Type one answer…" />
          <Button variant="secondary" size="lg" label="Pass" onClick={() => dispatch({type: 'pass'})} />
          <Button variant="primary" size="lg" label="Launch" isDisabled={!input.trim()} onClick={send} />
        </div>
      )}

      {phase === 'verdict' && result && verdict && (
        <section className="mid-card mid-verdict" data-pop role="status" aria-label="Verdict">
          <PixelIcon icon={verdict.icon} />
          <span className="mid-verdict-name">{verdict.name}</span>
          <span className="mid-verdict-points">
            {result.score} points · +{distanceFor(result.score)} m
          </span>
          <Text color="secondary" type="supporting">
            {verdict.hint}
            {result.input !== '' ? ` You said ${result.name ?? result.input}.` : ''}
          </Text>
          <Button variant="primary" size="lg" label={isLast ? 'See your trip' : 'Next prompt'} onClick={next} />
        </section>
      )}
    </main>
  );
}
