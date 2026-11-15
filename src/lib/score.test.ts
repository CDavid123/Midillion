import {describe, expect, it} from 'vitest';
import {distanceFor, IDEAL_RANK, middleAnswers, scoreRank} from './score';

describe('scoreRank', () => {
  it('peaks at the ideal rank', () => {
    expect(scoreRank(IDEAL_RANK)).toEqual({score: 100, band: 'middle'});
    for (let r = 1; r <= 60; r++) expect(scoreRank(r).score).toBeLessThanOrEqual(100);
    expect(scoreRank(7).score).toBeGreaterThan(scoreRank(6).score - 1);
  });
  it('scores the most popular answers low and calls them obvious', () => {
    expect(scoreRank(1)).toEqual({score: 10, band: 'obvious'});
    expect(scoreRank(2).score).toBeLessThan(25);
    expect(scoreRank(3).band).toBe('obvious');
    expect(scoreRank(3).score).toBeLessThan(45);
  });
  it('gives the middle zone (ranks 6 to 10) at least 80 points', () => {
    for (let r = 6; r <= 10; r++) {
      expect(scoreRank(r).band).toBe('middle');
      expect(scoreRank(r).score).toBeGreaterThanOrEqual(80);
    }
  });
  it('falls away gently toward the rare end, so a long list still rewards ranks 11 to 16', () => {
    expect(scoreRank(12).score).toBeGreaterThan(55);
    expect(scoreRank(12).band).toBe('close');
    expect(scoreRank(16).score).toBeGreaterThan(30);
    expect(scoreRank(25).band).toBe('niche');
    expect(scoreRank(60).score).toBe(10);
  });
  it('scores an answer that is not on the list the minimum, niche', () => {
    expect(scoreRank(null)).toEqual({score: 10, band: 'niche'});
  });
  it('always gives a whole number from 10 to 100', () => {
    for (let r = 1; r <= 80; r++) {
      const {score} = scoreRank(r);
      expect(Number.isInteger(score)).toBe(true);
      expect(score).toBeGreaterThanOrEqual(10);
      expect(score).toBeLessThanOrEqual(100);
    }
  });
});

describe('distanceFor', () => {
  it('is 10 metres a point', () => {
    expect(distanceFor(100)).toBe(1000);
    expect(distanceFor(10)).toBe(100);
  });
});

describe('middleAnswers', () => {
  it('returns ranks 6 to 10 and agrees with the score', () => {
    const list = Array.from({length: 40}, (_, i) => i + 1);
    expect(middleAnswers(list)).toEqual([6, 7, 8, 9, 10]);
    for (const rank of middleAnswers(list)) expect(scoreRank(rank).band).toBe('middle');
  });
});
