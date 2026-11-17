import {describe, expect, it} from 'vitest';
import {freeRoundLeft, mayPlayEndless, spendFreeRound} from './plan';

describe('plan', () => {
  it('gives one free Endless round a day', () => {
    const data = new Map<string, string>();
    const store = {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)};
    expect(freeRoundLeft(3, store)).toBe(true);
    spendFreeRound(3, store);
    expect(freeRoundLeft(3, store)).toBe(false);
    expect(freeRoundLeft(4, store)).toBe(true);
  });
  it('lets everyone play while payments are off, and Unlimited players always', () => {
    expect(mayPlayEndless({payments: false, unlimited: false, freeLeft: false})).toBe(true);
    expect(mayPlayEndless({payments: true, unlimited: true, freeLeft: false})).toBe(true);
    expect(mayPlayEndless({payments: true, unlimited: false, freeLeft: true})).toBe(true);
    expect(mayPlayEndless({payments: true, unlimited: false, freeLeft: false})).toBe(false);
  });
});
