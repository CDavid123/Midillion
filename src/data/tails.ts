// Merges the extra answers (tailsA.ts, tailsB.ts) onto the hand-ranked lists. A tail answer ranks below the original
// ones. An answer whose name is already typeable on the prompt is skipped; an alias already taken is dropped.
import {normalize} from '../lib/normalize';
import type {Answer} from '../lib/match';
import type {Prompt} from './prompt';
import {TAILS_A} from './tailsA';
import {TAILS_B} from './tailsB';

const TAILS: Record<string, string> = {...TAILS_A, ...TAILS_B};

export function withTails(prompts: readonly Prompt[], tails: Record<string, string> = TAILS): Prompt[] {
  return prompts.map((p) => {
    const taken = new Set(p.answers.flatMap((x) => [x.name, ...x.aliases]).map(normalize));
    const extra: Answer[] = [];
    for (const entry of (tails[p.id] ?? '').split(';')) {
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
