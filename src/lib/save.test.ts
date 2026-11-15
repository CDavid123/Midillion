import {describe, expect, it} from 'vitest';
import {promptsForDay} from '../data/daily';
import {reduce, startGame} from './game';
import {gameFromSave, HISTORY_KEY, loadHistory, loadSave, recordDay, SAVE_KEY, writeSave} from './save';
import {computeStats} from './stats';

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)};
}

const prompts = promptsForDay(1);
const played = reduce(startGame(prompts), {type: 'submit', input: prompts[0]!.answers[5]!.name});

describe('loadSave', () => {
  it('returns a valid same-day save and resumes at the first unanswered prompt', () => {
    const store = fakeStore();
    writeSave(4, played, store);
    const saved = loadSave(4, 7, store);
    expect(saved?.results[0]).not.toBeNull();
    const game = gameFromSave(prompts, saved!);
    expect(game.current).toBe(1);
    expect(game.finished).toBe(false);
  });
  it('marks a fully answered save as finished', () => {
    let g = startGame(prompts);
    for (let i = 0; i < 7; i++) {
      g = reduce(g, {type: 'pass'});
      g = reduce(g, {type: 'next'});
    }
    const store = fakeStore();
    writeSave(2, g, store);
    expect(gameFromSave(prompts, loadSave(2, 7, store)!).finished).toBe(true);
  });
  it('ignores another day, bad JSON, wrong shapes and out-of-range values', () => {
    const store = fakeStore();
    writeSave(4, played, store);
    expect(loadSave(5, 7, store)).toBeNull();
    expect(loadSave(1, 7, fakeStore({[SAVE_KEY]: '{bad'}))).toBeNull();
    expect(loadSave(1, 7, fakeStore({[SAVE_KEY]: '[]'}))).toBeNull();
    const bad = {day: 1, results: [{input: 'x', name: null, rank: null, score: 500, band: 'niche'}, null, null, null, null, null, null], current: 0, finished: false};
    expect(loadSave(1, 7, fakeStore({[SAVE_KEY]: JSON.stringify(bad)}))).toBeNull();
    const short = {day: 1, results: [null, null], current: 0, finished: false};
    expect(loadSave(1, 7, fakeStore({[SAVE_KEY]: JSON.stringify(short)}))).toBeNull();
  });
  it('survives a missing store', () => {
    expect(loadSave(1, 7, null)).toBeNull();
    expect(() => writeSave(1, played, null)).not.toThrow();
  });
});

describe('history and stats', () => {
  it('records a finished day once and drops invalid rows', () => {
    const store = fakeStore();
    recordDay({day: 3, distance: 4000, score: 400}, store);
    recordDay({day: 3, distance: 1, score: 1}, store);
    expect(loadHistory(store)).toHaveLength(1);
    expect(loadHistory(fakeStore({[HISTORY_KEY]: 'nope'}))).toEqual([]);
    expect(loadHistory(fakeStore({[HISTORY_KEY]: JSON.stringify([{day: 'x'}, {day: 2, distance: 10, score: 1}])}))).toHaveLength(1);
  });
  it('computes streaks, average and best', () => {
    const r = (day: number, distance: number) => ({day, distance, score: distance / 10});
    expect(computeStats([], 5)).toEqual({played: 0, average: 0, best: 0, streak: 0, maxStreak: 0});
    expect(computeStats([r(3, 3000), r(4, 4000), r(5, 5000)], 5)).toMatchObject({streak: 3, average: 4000, best: 5000});
    expect(computeStats([r(3, 3000), r(4, 4000)], 5).streak).toBe(2);
    expect(computeStats([r(3, 3000), r(4, 4000)], 6)).toMatchObject({streak: 0, maxStreak: 2});
  });
});
