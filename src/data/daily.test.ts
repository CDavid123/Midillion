import {describe, expect, it} from 'vitest';
import {BANK, BATCH_SIZE, dealDay, endlessPool, promptsForDay, PROMPTS_PER_DAY} from './daily';

const ids = (ps: readonly {id: string}[]) => ps.map((p) => p.id);

describe('the bank', () => {
  it('is whole batches of 70 with unique ids', () => {
    expect(BANK.length % BATCH_SIZE).toBe(0);
    expect(new Set(ids(BANK)).size).toBe(BANK.length);
  });
});

describe('promptsForDay', () => {
  it('gives seven different prompts, the same every time', () => {
    const a = promptsForDay(3);
    expect(a).toHaveLength(PROMPTS_PER_DAY);
    expect(new Set(ids(a)).size).toBe(PROMPTS_PER_DAY);
    expect(ids(promptsForDay(3))).toEqual(ids(a));
  });
  it('shows every prompt of a batch exactly once over its ten days', () => {
    const seen = new Map<string, number>();
    for (let d = 1; d <= 10; d++) for (const p of promptsForDay(d)) seen.set(p.id, (seen.get(p.id) ?? 0) + 1);
    expect(seen.size).toBe(BATCH_SIZE);
    expect([...seen.values()].every((n) => n === 1)).toBe(true);
  });
  it('deals a different order in the next round and copes with odd input', () => {
    expect(ids(promptsForDay(11))).not.toEqual(ids(promptsForDay(1)));
    expect(promptsForDay(0)).toHaveLength(PROMPTS_PER_DAY);
    expect(promptsForDay(5000)).toHaveLength(PROMPTS_PER_DAY);
  });
  it('never changes earlier days when another batch is added', () => {
    const two = [...BANK, ...BANK.map((p) => ({...p, id: p.id + '-b'}))];
    for (let d = 1; d <= 10; d++) expect(ids(dealDay(BANK, d))).toEqual(ids(dealDay(two, d)));
  });
});

describe('endlessPool', () => {
  const dayIds = (from: number, to: number) => new Set(Array.from({length: to - from + 1}, (_, i) => ids(promptsForDay(from + i))).flat());
  it('never holds today, and holds only past days once enough exist', () => {
    const pool = ids(endlessPool(BANK, 8));
    expect(pool.some((id) => dayIds(8, 8).has(id))).toBe(false);
    expect(new Set(pool)).toEqual(dayIds(1, 7));
  });
  it('tops up from the furthest future days right after launch, not the next ones', () => {
    const pool = ids(endlessPool(BANK, 2));
    expect(pool.length).toBeGreaterThanOrEqual(3 * PROMPTS_PER_DAY);
    expect(pool.some((id) => dayIds(2, 20).has(id))).toBe(false);
  });
  it('is the whole bank minus today after a full pass', () => {
    expect(endlessPool(BANK, 5000)).toHaveLength(BANK.length - PROMPTS_PER_DAY);
  });
});
