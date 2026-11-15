import {describe, expect, it} from 'vitest';
import {editDistance, matchAnswer} from './match';
import type {Answer} from './match';

const answers: Answer[] = [
  {name: 'Albert Einstein', aliases: ['Einstein']},
  {name: 'Isaac Newton', aliases: ['Newton']},
  {name: 'Marie Curie', aliases: ['Curie', 'Marie Sklodowska-Curie']},
  {name: 'Galileo Galilei', aliases: ['Galileo']},
];

describe('editDistance', () => {
  it('counts single-letter changes', () => {
    expect(editDistance('curie', 'curie')).toBe(0);
    expect(editDistance('curie', 'currie')).toBe(1);
    expect(editDistance('kitten', 'sitting')).toBe(3);
    expect(editDistance('', 'abc')).toBe(3);
  });
});

describe('matchAnswer', () => {
  it('matches names and aliases exactly, ignoring case, accents and punctuation', () => {
    expect(matchAnswer('EINSTEIN', answers)).toEqual({kind: 'exact', rank: 1, name: 'Albert Einstein'});
    expect(matchAnswer(' marie curie ', answers)).toEqual({kind: 'exact', rank: 3, name: 'Marie Curie'});
    expect(matchAnswer('Marie Skłodowska-Curie', answers).kind).not.toBe('exact'); // ł is not an accent
    expect(matchAnswer('Marie Sklodowska Curie', answers)).toEqual({kind: 'exact', rank: 3, name: 'Marie Curie'});
  });

  it('treats a plural as the same word', () => {
    expect(matchAnswer('curies', answers)).toEqual({kind: 'exact', rank: 3, name: 'Marie Curie'});
    expect(matchAnswer('newtons', answers).kind).toBe('exact');
  });

  it('finds a close match for a small typo and says it is close', () => {
    expect(matchAnswer('Galileio', answers)).toEqual({kind: 'close', rank: 4, name: 'Galileo Galilei'});
    expect(matchAnswer('Isac Newton', answers)).toEqual({kind: 'close', rank: 2, name: 'Isaac Newton'});
  });

  it('allows no typos in very short words', () => {
    const short: Answer[] = [{name: 'Cat', aliases: []}, {name: 'Dog', aliases: []}];
    expect(matchAnswer('Cot', short).kind).toBe('none');
    expect(matchAnswer('cat', short).kind).toBe('exact');
  });

  it('says none for an answer that is not on the list or empty', () => {
    expect(matchAnswer('Lise Meitner', answers)).toEqual({kind: 'none'});
    expect(matchAnswer('', answers)).toEqual({kind: 'none'});
    expect(matchAnswer('   ', answers)).toEqual({kind: 'none'});
  });

  it('prefers the more popular answer when two are equally close', () => {
    const two: Answer[] = [{name: 'Berlin', aliases: []}, {name: 'Bernin', aliases: []}];
    expect(matchAnswer('Berlir', two)).toMatchObject({kind: 'close', rank: 1});
  });
});
