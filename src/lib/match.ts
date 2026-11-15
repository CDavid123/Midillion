// Finds which answer on a prompt's ranked list a typed answer means. Exact after normalising, else a close match
// (a small typo) which the game confirms with the player, else no match.

import {normalize} from './normalize';

export type Answer = {name: string; aliases: readonly string[]};

export type Match =
  | {kind: 'exact' | 'close'; rank: number; name: string} // rank is 1 for the most popular answer
  | {kind: 'none'};

// Singular and plural count as the same word: "dolphins" is "dolphin".
export const canon = (s: string): string => (s.length > 3 && s.endsWith('s') && !s.endsWith('ss') ? s.slice(0, -1) : s);

export function editDistance(a: string, b: string): number {
  const row = Array.from({length: b.length + 1}, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0]!;
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]!;
      row[j] = Math.min(row[j]! + 1, row[j - 1]! + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length]!;
}

// How many typos are allowed for a given length: none for very short words, more for long names.
function allowedTypos(length: number): number {
  if (length <= 4) return 0;
  if (length <= 8) return 1;
  return 2;
}

export function matchAnswer(input: string, answers: readonly Answer[]): Match {
  const typed = normalize(input);
  if (!typed) return {kind: 'none'};

  let best: {rank: number; name: string; distance: number} | null = null;
  for (let i = 0; i < answers.length; i++) {
    const answer = answers[i]!;
    for (const key of [answer.name, ...answer.aliases].map(normalize)) {
      if (!key) continue;
      if (key === typed || canon(key) === canon(typed)) return {kind: 'exact', rank: i + 1, name: answer.name};
      const distance = editDistance(typed, key);
      if (distance <= allowedTypos(Math.max(typed.length, key.length)) && (!best || distance < best.distance)) {
        best = {rank: i + 1, name: answer.name, distance};
      }
    }
  }
  return best ? {kind: 'close', rank: best.rank, name: best.name} : {kind: 'none'};
}
