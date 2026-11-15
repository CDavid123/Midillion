// The verdict for an answer: a name, an icon and a line of explanation, like a rank in a game.

import type {Band} from './score';
import {FEEDBACK} from './score';

export type IconName = 'zzz' | 'question' | 'compass' | 'crowd' | 'target' | 'nearly' | 'star';

export type Verdict = {name: string; icon: IconName; hint: string};

type Input = {input: string; rank: number | null; score: number; band: Band};

export function verdictFor(r: Input): Verdict {
  if (r.input === '') return {name: 'Napped', icon: 'zzz', hint: 'You passed. No push this time.'};
  switch (r.band) {
    case 'middle':
      return r.score >= 97
        ? {name: 'Dead centre', icon: 'star', hint: FEEDBACK.middle}
        : {name: 'Bullseye', icon: 'target', hint: FEEDBACK.middle};
    case 'close':
      return {name: 'Nearly there', icon: 'nearly', hint: FEEDBACK.close};
    case 'obvious':
      return {name: 'Crowd favourite', icon: 'crowd', hint: FEEDBACK.obvious};
    case 'niche':
      return r.rank === null
        ? {name: 'Wild card', icon: 'question', hint: FEEDBACK.niche}
        : {name: 'Off the beaten path', icon: 'compass', hint: FEEDBACK.niche};
  }
}
