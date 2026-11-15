import {describe, expect, it} from 'vitest';
import {PROMPTS} from '../data/prompts';
import {reduce, startGame, totalDistance, totalScore} from './game';

const five = PROMPTS.slice(0, 5);
const scientist = five[0]!; // Albert Einstein is rank 1 and Nikola Tesla is rank 7 of 14

describe('game', () => {
  it('counts an exact answer at once', () => {
    const s = reduce(startGame(five), {type: 'submit', input: 'Tesla'});
    expect(s.pending).toBeNull();
    expect(s.results[0]).toMatchObject({name: 'Nikola Tesla', rank: 7, band: 'middle'});
    expect(s.results[0]!.score).toBeGreaterThanOrEqual(90);
  });

  it('waits for confirmation on a close match, then counts it', () => {
    let s = reduce(startGame(five), {type: 'submit', input: 'Nikola Tessla'});
    expect(s.results[0]).toBeNull();
    expect(s.pending?.match).toMatchObject({kind: 'close', name: 'Nikola Tesla'});
    s = reduce(s, {type: 'confirm'});
    expect(s.results[0]).toMatchObject({rank: 7, input: 'Nikola Tessla'});
    expect(s.pending).toBeNull();
  });

  it('lets the player change an answer instead of confirming', () => {
    let s = reduce(startGame(five), {type: 'submit', input: 'Nikola Tessla'});
    s = reduce(s, {type: 'change'});
    expect(s.pending).toBeNull();
    expect(s.results[0]).toBeNull();
  });

  it('counts an unlisted answer as niche, 10 points, after confirmation', () => {
    let s = reduce(startGame(five), {type: 'submit', input: 'Lise Meitner'});
    expect(s.pending?.match.kind).toBe('none');
    s = reduce(s, {type: 'confirm'});
    expect(s.results[0]).toMatchObject({name: null, rank: null, score: 10, band: 'niche'});
  });

  it('lets the player pass a prompt for 0 points', () => {
    const s = reduce(startGame(five), {type: 'pass'});
    expect(s.results[0]).toMatchObject({input: '', score: 0});
    expect(totalDistance(s)).toBe(0);
    expect(reduce(s, {type: 'pass'})).toBe(s);
  });

  it('ignores empty input and a second answer to the same prompt', () => {
    const start = startGame(five);
    expect(reduce(start, {type: 'submit', input: '   '})).toBe(start);
    const answered = reduce(start, {type: 'submit', input: 'Einstein'});
    expect(reduce(answered, {type: 'submit', input: 'Newton'})).toBe(answered);
  });

  it('does not advance before an answer, and finishes after the fifth prompt', () => {
    let s = startGame(five);
    expect(reduce(s, {type: 'next'})).toBe(s);
    for (let i = 0; i < 5; i++) {
      s = reduce(s, {type: 'submit', input: five[i]!.answers[6]!.name});
      s = reduce(s, {type: 'next'});
    }
    expect(s.finished).toBe(true);
    expect(s.current).toBe(4);
  });

  it('totals score and distance (10 metres a point)', () => {
    let s = startGame(five);
    s = reduce(s, {type: 'submit', input: 'Einstein'}); // rank 1: 10 points
    expect(totalScore(s)).toBe(10);
    expect(totalDistance(s)).toBe(100);
    expect(scientist.answers[0]!.name).toBe('Albert Einstein');
  });
});
