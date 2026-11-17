// The Unlimited plan. Free players get the daily trip plus one Endless round per local day; Unlimited players get
// endless rounds. While payments are off (`VITE_PAYMENTS` not '1'), Endless stays free for everyone: that is the switch.
// Honest limit: the prompts ship inside the page, so a technical player can get round the gate. Fine for a small game.

import type {Store} from './settings';

export const ENDLESS_KEY = 'midillion-endless-v1'; // the last day a free Endless round was used
export const paymentsOn = (): boolean => import.meta.env.VITE_PAYMENTS === '1';
export const accountsOn = (): boolean => import.meta.env.VITE_ACCOUNTS === '1';

export function freeRoundLeft(day: number, store: Store | null): boolean {
  try {
    return store?.getItem(ENDLESS_KEY) !== String(day);
  } catch {
    return true;
  }
}

export function spendFreeRound(day: number, store: Store | null): void {
  try {
    store?.setItem(ENDLESS_KEY, String(day));
  } catch {
    // Storage blocked: the round is free again after a reload. Acceptable.
  }
}

export const mayPlayEndless = (o: {payments: boolean; unlimited: boolean; freeLeft: boolean}): boolean =>
  !o.payments || o.unlimited || o.freeLeft;
