// Scoring. Answers on a prompt are ranked by how popular they are. The middle of the ranking scores 100; the
// most popular answer and the rarest both score 10, and so does an answer that is not on the list at all.

export type Band = 'obvious' | 'close' | 'middle' | 'niche';

export type Scored = {score: number; band: Band};

// `rank` is 1 for the most popular answer, null for an answer not on the list, `count` is the list length.
export function scoreRank(rank: number | null, count: number): Scored {
  if (rank === null || count < 2) return {score: 10, band: 'niche'};
  const p = (rank - 1) / (count - 1); // 0 = most popular, 1 = rarest on the list
  const score = Math.round(10 + 90 * (1 - 2 * Math.abs(p - 0.5)));
  const band: Band = p < 0.15 ? 'obvious' : p > 0.85 ? 'niche' : Math.abs(p - 0.5) <= 0.15 ? 'middle' : 'close';
  return {score, band};
}

// Each point of score carries you 10 metres sideways.
export const distanceFor = (score: number): number => score * 10;

export const FEEDBACK: Record<Band, string> = {
  obvious: 'Too obvious: most people say this first.',
  close: 'Close to the middle.',
  middle: 'Right in the middle!',
  niche: 'Too niche: hardly anyone says this.',
};

// The answers in the middle zone of a ranked list: the ones that score best. Shown only after the round.
export function middleAnswers<T>(answers: readonly T[]): T[] {
  const n = answers.length;
  if (n < 2) return [...answers];
  return answers.filter((_, index) => Math.abs(index / (n - 1) - 0.5) <= 0.15);
}
