// Scoring. Answers on a prompt are ranked by how popular they are (rank 1 is what most people say first). Popularity falls
// away quickly, so the best answers, the ones everybody knows but few say first, sit around rank 7 whatever the length of
// the list. The score peaks there and falls off gently on both sides, faster toward the obvious end and slower toward the
// rare end, so a long list can reward many reasonable answers. An answer not on the list at all scores the minimum.

export type Band = 'obvious' | 'close' | 'middle' | 'niche';

export type Scored = {score: number; band: Band};

export const IDEAL_RANK = 7;
const WIDTH = 0.8; // how quickly the score falls away from the ideal rank (on a log scale)

// `rank` is 1 for the most popular answer, null for an answer not on the list. `count` is kept for callers that pass it.
export function scoreRank(rank: number | null, _count?: number): Scored {
  if (rank === null || rank < 1) return {score: 10, band: 'niche'};
  const z = Math.log(rank / IDEAL_RANK) / WIDTH;
  const score = Math.max(10, Math.round(100 * Math.exp(-z * z)));
  const band: Band = rank <= 3 ? 'obvious' : rank >= 17 ? 'niche' : rank >= 6 && rank <= 10 ? 'middle' : 'close';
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

// The answers in the middle zone of a ranked list (ranks 6 to 10): the ones that score best. Shown only after the round.
export function middleAnswers<T>(answers: readonly T[]): T[] {
  return answers.slice(5, 10);
}
