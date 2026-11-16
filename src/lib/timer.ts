// The question timer: 30 seconds per question, and the last 10 are the hurry phase. When time runs out the game
// takes what the player has: an open "did you mean" question is accepted, typed text is sent, an empty box is a pass.

import type {Action} from './game';

export const QUESTION_SECONDS = 30;
export const HURRY_SECONDS = 10;

/** Whole seconds left on the clock, never below zero. */
export const secondsLeft = (deadlineMs: number, nowMs: number): number => Math.max(0, Math.ceil((deadlineMs - nowMs) / 1000));

export const isHurry = (left: number): boolean => left <= HURRY_SECONDS;

/** What to dispatch when the clock reaches zero. A confirm after an exact match does nothing, so it is safe to add. */
export function timeoutActions(hasPending: boolean, typed: string): Action[] {
  if (hasPending) return [{type: 'confirm'}];
  if (typed.trim()) return [{type: 'submit', input: typed}, {type: 'confirm'}];
  return [{type: 'pass'}];
}
