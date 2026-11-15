import {describe, expect, it} from 'vitest';
import {distanceFor, middleAnswers, scoreRank} from './score';

describe('scoreRank', () => {
  it('scores the middle of a list 100', () => {
    expect(scoreRank(6, 11)).toEqual({score: 100, band: 'middle'});
    expect(scoreRank(2, 3)).toEqual({score: 100, band: 'middle'});
  });

  it('scores the most popular and the rarest 10', () => {
    expect(scoreRank(1, 12)).toEqual({score: 10, band: 'obvious'});
    expect(scoreRank(12, 12)).toEqual({score: 10, band: 'niche'});
  });

  it('scores an answer that is not on the list 10, niche', () => {
    expect(scoreRank(null, 12)).toEqual({score: 10, band: 'niche'});
  });

  it('is the same on both sides of the middle and rises toward it', () => {
    expect(scoreRank(4, 11).score).toBe(scoreRank(8, 11).score);
    expect(scoreRank(3, 11).score).toBeGreaterThan(scoreRank(2, 11).score);
    expect(scoreRank(5, 11).score).toBeGreaterThan(scoreRank(4, 11).score);
  });

  it('puts the Romanian example in the middle: rank 6 of 12 scores high', () => {
    expect(scoreRank(6, 12).score).toBeGreaterThanOrEqual(90);
    expect(scoreRank(6, 12).band).toBe('middle');
  });

  it('always gives a whole number from 10 to 100', () => {
    for (let n = 3; n <= 20; n++) {
      for (let r = 1; r <= n; r++) {
        const {score} = scoreRank(r, n);
        expect(Number.isInteger(score)).toBe(true);
        expect(score).toBeGreaterThanOrEqual(10);
        expect(score).toBeLessThanOrEqual(100);
      }
    }
  });

  it('copes with a list too short to rank', () => {
    expect(scoreRank(1, 1)).toEqual({score: 10, band: 'niche'});
  });
});

describe('distanceFor', () => {
  it('is 10 metres a point', () => {
    expect(distanceFor(100)).toBe(1000);
    expect(distanceFor(10)).toBe(100);
  });
});

describe('middleAnswers', () => {
  it('returns the answers around the centre of a list', () => {
    const list = Array.from({length: 14}, (_, i) => i + 1);
    expect(middleAnswers(list)).toEqual([6, 7, 8, 9]);
  });
  it('agrees with the score: every middle answer scores at least 70', () => {
    const n = 14;
    const list = Array.from({length: n}, (_, i) => i + 1);
    for (const rank of middleAnswers(list)) expect(scoreRank(rank, n).score).toBeGreaterThanOrEqual(70);
  });
});
