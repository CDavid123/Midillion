// The state of one five-prompt game. Pure, so it is easy to test.
// Flow for each prompt: the player submits a typed answer. An exact match counts at once. A close match or no match
// waits for the player to confirm ("Did you mean ...?" or "Not on our list, keep it?"), or to change it.

import type {Prompt} from '../data/prompts';
import {matchAnswer} from './match';
import type {Match} from './match';
import {distanceFor, scoreRank} from './score';
import type {Band} from './score';

export type Result = {
  /** What the player typed. */
  input: string;
  /** The answer on the list it counted as, or null when it was not on the list. */
  name: string | null;
  rank: number | null;
  score: number;
  band: Band;
};

export type Pending = {input: string; match: Exclude<Match, {kind: 'exact'}>};

export type GameState = {
  prompts: readonly Prompt[];
  results: (Result | null)[];
  current: number;
  pending: Pending | null;
  finished: boolean;
};

export type Action =
  | {type: 'submit'; input: string}
  | {type: 'confirm'}
  | {type: 'pass'}
  | {type: 'change'}
  | {type: 'next'};

export function startGame(prompts: readonly Prompt[]): GameState {
  return {prompts, results: prompts.map(() => null), current: 0, pending: null, finished: false};
}

function withResult(state: GameState, input: string, rank: number | null, name: string | null): GameState {
  const count = state.prompts[state.current]!.answers.length;
  const {score, band} = scoreRank(rank, count);
  const results = [...state.results];
  results[state.current] = {input, name, rank, score, band};
  return {...state, results, pending: null};
}

export function reduce(state: GameState, action: Action): GameState {
  if (state.finished) return state;
  const i = state.current;

  switch (action.type) {
    case 'submit': {
      if (state.results[i] !== null) return state;
      const input = action.input.trim();
      if (!input) return state;
      const match = matchAnswer(input, state.prompts[i]!.answers);
      if (match.kind === 'exact') return withResult(state, input, match.rank, match.name);
      return {...state, pending: {input, match}};
    }
    case 'confirm': {
      const {pending} = state;
      if (!pending || state.results[i] !== null) return state;
      return pending.match.kind === 'close'
        ? withResult(state, pending.input, pending.match.rank, pending.match.name)
        : withResult(state, pending.input, null, null);
    }
    case 'pass': {
      if (state.results[i] !== null) return state;
      const results = [...state.results];
      results[i] = {input: '', name: null, rank: null, score: 0, band: 'niche'};
      return {...state, results, pending: null};
    }
    case 'change':
      return state.pending ? {...state, pending: null} : state;
    case 'next': {
      if (state.results[i] === null) return state;
      if (i === state.prompts.length - 1) return {...state, finished: true};
      return {...state, current: i + 1};
    }
  }
}

export const totalScore = (state: GameState): number => state.results.reduce<number>((sum, r) => sum + (r?.score ?? 0), 0);
export const totalDistance = (state: GameState): number =>
  state.results.reduce<number>((sum, r) => sum + (r ? distanceFor(r.score) : 0), 0);
