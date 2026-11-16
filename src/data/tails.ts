// Merges the extra answers (tailsA.ts, tailsB.ts) onto the hand-ranked lists. A tail answer ranks below the original
// ones. An answer whose name is already typeable on the prompt is skipped; an alias already taken is dropped.
import {normalize} from '../lib/normalize';
import type {Answer} from '../lib/match';
import type {Prompt} from './prompt';
import {TAILS_A} from './tailsA';
import {TAILS_B} from './tailsB';
import {TAILS_C} from './tailsC';

const TAILS: Record<string, string> = {...TAILS_A, ...TAILS_B};

export function withTails(prompts: readonly Prompt[], tails: Record<string, string> = TAILS): Prompt[] {
  return prompts.map((p) => {
    const taken = new Set(p.answers.flatMap((x) => [x.name, ...x.aliases]).map(normalize));
    const extra: Answer[] = [];
    for (const entry of `${tails[p.id] ?? ''};${TAILS_C[p.id] ?? ''}`.split(';')) {
      const [name, aliasList = ''] = entry.split('|').map((s) => s.trim());
      if (!name || taken.has(normalize(name))) continue;
      taken.add(normalize(name));
      const aliases = aliasList.split(',').map((s) => s.trim()).filter((s) => s && !taken.has(normalize(s)));
      for (const s of aliases) taken.add(normalize(s));
      extra.push({name, aliases});
    }
    return {...p, answers: [...p.answers, ...extra]};
  });
}

/** A whole batch from rows of [id, prompt, ranked list in the tails format]. */
export const fromRows = (rows: readonly (readonly [string, string, string])[]): Prompt[] =>
  withTails(rows.map(([id, text]) => ({id, text, answers: []})), Object.fromEntries(rows.map(([id, , list]) => [id, list])));
