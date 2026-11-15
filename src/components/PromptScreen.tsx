// One prompt: the scenery with the traveller, the question, the box to type in, the confirmation step, and after
// the answer the revealed ranking, the score and the push sideways.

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
import {Board} from './Board';
import {Meters} from './Meters';
import {Scene} from './Scene';

type Props = {state: GameState; dispatch: (action: Action) => void; biome: Biome; isStill: boolean};

export function PromptScreen({state, dispatch, biome, isStill}: Props) {
  const [input, setInput] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const i = state.current;
  const prompt = state.prompts[i]!;
  const result = state.results[i];
  const pending = state.pending;
  const isLast = i === state.prompts.length - 1;

  const burst = useMemo(() => (result ? {id: i + 1, power: result.score / 100} : null), [i, result]);

  // Keep keyboard focus where the player needs it: the box while typing, the main button after each step.
  // The move waits a moment: if it happened at once, the same Enter key press that sent the answer would also
  // press the button that just received focus.
  useEffect(() => {
    const el = panel.current;
    if (!el) return;
    const id = setTimeout(() => {
      if (result || pending) el.querySelector<HTMLElement>('[data-variant="primary"]')?.focus({preventScroll: true});
      else el.querySelector<HTMLElement>('input')?.focus({preventScroll: true});
    }, 150);
    return () => clearTimeout(id);
  }, [result, pending]);

  // A sound for the reveal.
  useEffect(() => {
    if (result) reveal(result.score);
  }, [result]);

  const send = () => {
    if (!input.trim()) return;
    submitSound();
    dispatch({type: 'submit', input});
  };

  return (
    <main className="mid-page" data-phase={result ? 'reveal' : 'ask'}>
      <Scene biome={biome} isStill={isStill} withTraveller burst={burst} />
      <div className="mid-panel" ref={panel}>
        <VStack gap={5} align="start">
          <HStack gap={4} hAlign="between" width="100%">
            <span className="mid-kicker">
              Prompt {i + 1} of {state.prompts.length} · {biome.name}
            </span>
            <span className="mid-kicker">
              <Meters value={totalDistance(state)} isStill={isStill} />
            </span>
          </HStack>
          <h1 className="mid-prompt">{prompt.text}</h1>

          {!result && !pending && (
            <VStack gap={4} align="start" width="100%">
              <TextInput label="Your answer" value={input} onChange={setInput} onEnter={send} size="lg" placeholder="Type a name" />
              <Button variant="primary" size="lg" label="Answer" onClick={send} />
              <Text color="secondary" type="supporting">
                Score by how close you are to the middle of the crowd's ranking. The ranking is estimated.
              </Text>
            </VStack>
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
            <VStack gap={4} align="start" width="100%">
              <Text type="large" weight="semibold" aria-live="polite">
                {FEEDBACK[result.band]} {result.score} points, {distanceFor(result.score)} m.
              </Text>
              <Text color="secondary">
                {result.name
                  ? `You said "${result.input}", which is ${result.name}, number ${result.rank} of ${prompt.answers.length} on the estimated ranking.`
                  : `You said "${result.input}". It is not on the list.`}
              </Text>
              <Board answers={prompt.answers} rank={result.rank} />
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
      </div>
    </main>
  );
}
