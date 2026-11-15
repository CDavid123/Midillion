// Saving the day's game and the history of finished days in localStorage. Every read is defensive: bad JSON, the
// wrong shape or another day's save is ignored, never trusted.

import type {Prompt} from '../data/prompt';
import type {GameState, Result} from './game';
import type {Band} from './score';

export type Store = Pick<Storage, 'getItem' | 'setItem'>;
export type SavedGame = {day: number; results: (Result | null)[]; current: number; finished: boolean};
export type DayRecord = {day: number; distance: number; score: number};

export const SAVE_KEY = 'midillion-save-v1';
export const HISTORY_KEY = 'midillion-history-v1';
const MAX_HISTORY = 400;
const BANDS: readonly Band[] = ['obvious', 'close', 'middle', 'niche'];

const defaultStore = (): Store | null => (typeof localStorage !== 'undefined' ? localStorage : null);

function readJson(key: string, store: Store | null): unknown {
  try {
    const raw = store?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const isInt = (v: unknown, min: number, max: number): v is number => typeof v === 'number' && Number.isInteger(v) && v >= min && v <= max;

function validResult(r: unknown): r is Result {
  if (!r || typeof r !== 'object') return false;
  const x = r as Partial<Result>;
  return (
    typeof x.input === 'string' &&
    x.input.length <= 200 &&
    (x.name === null || typeof x.name === 'string') &&
    (x.rank === null || isInt(x.rank, 1, 60)) &&
    isInt(x.score, 0, 100) &&
    BANDS.includes(x.band as Band)
  );
}

export function loadSave(day: number, promptCount: number, store: Store | null = defaultStore()): SavedGame | null {
  const v = readJson(SAVE_KEY, store) as Partial<SavedGame> | null;
  if (!v || typeof v !== 'object' || v.day !== day) return null;
  if (!Array.isArray(v.results) || v.results.length !== promptCount) return null;
  if (!v.results.every((r) => r === null || validResult(r))) return null;
  if (!isInt(v.current, 0, promptCount - 1) || typeof v.finished !== 'boolean') return null;
  return {day: v.day, results: v.results as (Result | null)[], current: v.current, finished: v.finished};
}

export function writeSave(day: number, game: GameState, store: Store | null = defaultStore()): void {
  const saved: SavedGame = {day, results: game.results, current: game.current, finished: game.finished};
  try {
    store?.setItem(SAVE_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be full or blocked; the game still works for this page.
  }
}

// Rebuilds a game from a saved one. Answered prompts stay answered; play resumes at the first unanswered prompt.
export function gameFromSave(prompts: readonly Prompt[], saved: SavedGame): GameState {
  const first = saved.results.findIndex((r) => r === null);
  return {
    prompts,
    results: [...saved.results],
    current: first === -1 ? prompts.length - 1 : first,
    pending: null,
    finished: first === -1,
  };
}

export function loadHistory(store: Store | null = defaultStore()): DayRecord[] {
  const v = readJson(HISTORY_KEY, store);
  if (!Array.isArray(v)) return [];
  return v.filter(
    (r): r is DayRecord => !!r && isInt((r as DayRecord).day, 1, 100000) && isInt((r as DayRecord).distance, 0, 100000) && isInt((r as DayRecord).score, 0, 1000),
  );
}

// Adds a finished day once. A second call for the same day changes nothing.
export function recordDay(r: DayRecord, store: Store | null = defaultStore()): DayRecord[] {
  const history = loadHistory(store);
  if (history.some((h) => h.day === r.day)) return history;
  const next = [...history, r].sort((a, b) => a.day - b.day).slice(-MAX_HISTORY);
  try {
    store?.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // Ignored: see writeSave.
  }
  return next;
}
