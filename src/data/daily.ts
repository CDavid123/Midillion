// The day's seven prompts. Prompts come in batches of 70 (ten days of seven); each batch is its own shuffled deck,
// so adding a new batch never changes days already played, as long as it is added before the days that would
// otherwise repeat an older batch.

import {seededShuffle} from '../lib/rng';
import type {Prompt} from './prompt';
import {BATCH_2} from './batch2';
import {BATCH_3} from './batch3';
import {BATCH_4} from './batch4';
import {BATCH_5} from './batch5';
import {BATCH_1} from './prompts';

export const PROMPTS_PER_DAY = 7;
export const BATCH_SIZE = 70;
const DAYS_PER_DECK = BATCH_SIZE / PROMPTS_PER_DAY;

/** Every batch in order. Add a new batch of 70 by appending its file here. */
export const BANK: readonly Prompt[] = [...BATCH_1, ...BATCH_2, ...BATCH_3, ...BATCH_4, ...BATCH_5];

export function dealDay(bank: readonly Prompt[], day: number): Prompt[] {
  const batches = Math.max(1, Math.floor(bank.length / BATCH_SIZE));
  const d = Math.max(1, Math.floor(day)) - 1;
  const deckIndex = Math.floor(d / DAYS_PER_DECK);
  const start = (deckIndex % batches) * BATCH_SIZE;
  const deck = seededShuffle(bank.slice(start, start + BATCH_SIZE), deckIndex + 1);
  const slot = d % DAYS_PER_DECK;
  return deck.slice(slot * PROMPTS_PER_DAY, (slot + 1) * PROMPTS_PER_DAY);
}

export const promptsForDay = (day: number): Prompt[] => dealDay(BANK, day);
