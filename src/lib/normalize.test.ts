import {describe, expect, it} from 'vitest';
import {normalize} from './normalize';

describe('normalize', () => {
  it('removes case, accents and punctuation', () => {
    expect(normalize('  Marie  CURIE! ')).toBe('marie curie');
    expect(normalize('Ștefan cel Mare')).toBe('stefan cel mare');
    expect(normalize("O'Keeffe-Smith")).toBe('o keeffe smith');
  });
  it('drops a leading article', () => {
    expect(normalize('The Beatles')).toBe('beatles');
    expect(normalize('an apple')).toBe('apple');
    expect(normalize('Thea')).toBe('thea');
  });
  it('keeps letters from other alphabets and gives an empty string for nothing', () => {
    expect(normalize('Αθήνα')).toBe('αθηνα');
    expect(normalize('  !?  ')).toBe('');
  });
});
