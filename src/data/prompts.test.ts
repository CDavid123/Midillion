import {describe, expect, it} from 'vitest';
import {normalize} from '../lib/normalize';
import {BANK as PROMPTS} from './daily';

describe('PROMPTS', () => {
  it('has at least 70 prompts (batch 1) with unique ids and texts that end with a full stop', () => {
    expect(PROMPTS.length).toBeGreaterThanOrEqual(70);
    expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
    for (const p of PROMPTS) expect(p.text).toMatch(/\.$/);
  });

  it('ranks 30 to 200 answers per prompt, each with a name', () => {
    for (const p of PROMPTS) {
      expect(p.answers.length).toBeGreaterThanOrEqual(30);
      expect(p.answers.length).toBeLessThanOrEqual(200);
      for (const answer of p.answers) expect(answer.name.trim().length).toBeGreaterThan(0);
    }
  });

  it('never lets one typed form mean two different answers', () => {
    for (const p of PROMPTS) {
      const owner = new Map<string, string>();
      for (const answer of p.answers) {
        for (const key of [answer.name, ...answer.aliases].map(normalize)) {
          expect(key.length, `${p.id}: empty key for ${answer.name}`).toBeGreaterThan(0);
          const seen = owner.get(key);
          expect(seen === undefined || seen === answer.name, `${p.id}: "${key}" belongs to both ${seen} and ${answer.name}`).toBe(true);
          owner.set(key, answer.name);
        }
      }
    }
  });
});
