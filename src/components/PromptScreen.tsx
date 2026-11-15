// One prompt, shown inside the game world: the scenery fills the screen, small cards float on it (distance,
// progress, sound and quit), the question is a card in the middle, and the answer bar sits at the bottom.
// After an answer only the band and the push are shown; the full ranking is kept for the end of the round.

import {useEffect, useMemo, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {VStack} from '@astryxdesign/core/VStack';
import type {Biome} from '../data/biomes';
import {totalDistance} from '../lib/game';
import type {Action, GameState} from '../lib/game';
import {distanceFor, FEEDBACK} from '../lib/score';
import {reveal, submit as submitSound} from '../lib/sound';
import {Meters} from './Meters';
import {Scene} from './Scene';

export const TRIP_METRES = 5000; // the end of the track: five perfect answers

type Props = {
  state: GameState;
  dispatch: (action: Action) => void;
  biome: Biome;
  isStill: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onQuit: () => void;
};

export function PromptScreen({state, dispatch, biome, isStill, isMuted, onToggleMute, onQuit}: Props) {
  const [input, setInput] = useState('');
  const world = useRef<HTMLElement>(null);
  const i = state.current;
  const total = state.prompts.length;
  const prompt = state.prompts[i]!;
  const result = state.results[i];
  const pending = state.pending;
  const isLast = i === total - 1;
  const distance = totalDistance(state);

  const burst = useMemo(() => (result ? {id: i + 1, power: result.score / 100} : null), [i, result]);

  // Keep keyboard focus where the player needs it: the box while typing, the main button after each step.
  // The move waits a moment: if it happened at once, the same Enter key press that sent the answer would also
  // press the button that just received focus.
  useEffect(() => {
    const el = world.current;
    if (!el) return;
    const id = setTimeout(() => {
      if (result || pending) el.querySelector<HTMLElement>('.mid-card [data-variant="primary"]')?.focus({preventScroll: true});
      else el.querySelector<HTMLElement>('.mid-bar input')?.focus({preventScroll: true});
    }, 150);
    return () => clearTimeout(id);
  }, [result, pending]);

  // A sound for the reveal.
  useEffect(() => {
    if (result && result.score > 0) reveal(result.score);
  }, [result]);

  const send = () => {
    if (!input.trim()) return;
    submitSound();
    dispatch({type: 'submit', input});
  };

  return (
    <main className="mid-world" ref={world}>
      <Scene biome={biome} isStill={isStill} withTraveller burst={burst} />

      <header className="mid-hud">
        <div className="mid-hudcard">
          <span className="mid-kicker">Distance</span>
          <span className="mid-hudvalue">
            <Meters value={distance} isStill={isStill} />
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
        {[0, 1, 2, 3, 4, 5].map((k) => (
          <span key={k} className="mid-track-tick" style={{left: `${(k / 5) * 100}%`}}>
            {k === 0 ? '0' : `${k}k`}
          </span>
        ))}
        <span className="mid-track-dot" style={{left: `${Math.min(100, (distance / TRIP_METRES) * 100)}%`}} />
      </div>

      <section className="mid-card" aria-label="Prompt">
        <VStack gap={4} align="start">
          <span className="mid-kicker">{biome.name}</span>
          <h1 className="mid-prompt">{prompt.text}</h1>

          {!result && !pending && (
            <Text color="secondary" type="supporting">
              ▶ the answer in the middle flies furthest ▶
            </Text>
          )}

          {!result && pending && (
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

          {result && (
            <VStack gap={3} align="start" width="100%">
              <Text type="large" weight="semibold" aria-live="polite">
                {result.input === '' ? 'Passed. No push this time.' : FEEDBACK[result.band]}
              </Text>
              <Text color="secondary">
                {result.score} points, +{distanceFor(result.score)} m
                {result.input !== '' && result.name ? ` · you said ${result.name}` : result.input !== '' ? ` · you said ${result.input}` : ''}
              </Text>
              <Button
                variant="primary"
                size="lg"
                label={isLast ? 'See your trip' : 'Next prompt'}
                onClick={() => {
                  setInput('');
                  dispatch({type: 'next'});
                }}
              />
            </VStack>
          )}
        </VStack>
      </section>

      {!result && !pending && (
        <div className="mid-bar">
          <TextInput label="Your answer" isLabelHidden value={input} onChange={setInput} onEnter={send} size="lg" placeholder="Type one answer…" />
          <Button variant="secondary" size="lg" label="Pass" onClick={() => dispatch({type: 'pass'})} />
          <Button variant="primary" size="lg" label="Launch" isDisabled={!input.trim()} onClick={send} />
        </div>
      )}
    </main>
  );
}
