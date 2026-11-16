import {describe, expect, it} from 'vitest';
import {a} from '../data/prompt';
import {reduce, startGame} from './game';
import {isHurry, secondsLeft, timeoutActions} from './timer';

const prompts = [{id: 'p', text: 'Name a fruit.', answers: [a('Apple'), a('Banana'), a('Strawberry')]}];
const run = (hasPending: boolean, typed: string, start = startGame(prompts)) => timeoutActions(hasPending, typed).reduce(reduce, start);

describe('the question timer', () => {
  it('counts whole seconds down to zero and never below', () => {
    expect(secondsLeft(30_000, 0)).toBe(30);
    expect(secondsLeft(30_000, 20_001)).toBe(10);
    expect(secondsLeft(30_000, 30_000)).toBe(0);
    expect(secondsLeft(30_000, 99_000)).toBe(0);
  });
  it('hurries in the last ten seconds', () => {
    expect(isHurry(11)).toBe(false);
    expect(isHurry(10)).toBe(true);
  });
  it('passes when nothing was typed', () => {
    expect(run(false, '  ').results[0]).toMatchObject({input: '', score: 0});
  });
  it('sends typed text, also when it is a typo or not on the list', () => {
    expect(run(false, 'banana').results[0]?.name).toBe('Banana');
    expect(run(false, 'strawbery').results[0]?.name).toBe('Strawberry');
    expect(run(false, 'zzzzzz').results[0]).toMatchObject({input: 'zzzzzz', rank: null});
  });
  it('accepts an open question', () => {
    const asked = reduce(startGame(prompts), {type: 'submit', input: 'strawbery'});
    expect(asked.pending).not.toBeNull();
    expect(run(true, '', asked).results[0]?.name).toBe('Strawberry');
  });
});
