// The ranking revealed after an answer: every answer on the list from most to least popular, the middle zone
// marked, and the player's answer highlighted. Hand-built (agreed exception: Astryx has no component for it).

import type {Answer} from '../lib/match';

type Props = {
  answers: readonly Answer[];
  /** Rank of the player's answer (1 is most popular), or null when it was not on the list. */
  rank: number | null;
};

export function Board({answers, rank}: Props) {
  const n = answers.length;
  return (
    <ol className="mid-board" aria-label="The answers from most to least popular">
      {answers.map((answer, index) => {
        const r = index + 1;
        const p = n > 1 ? index / (n - 1) : 0;
        const isMiddle = Math.abs(p - 0.5) <= 0.15;
        const isYou = rank === r;
        return (
          <li
            key={answer.name}
            className="mid-board-row"
            data-middle={isMiddle}
            data-you={isYou}
            style={{'--w': `${100 - (index / n) * 70}%`} as React.CSSProperties}
          >
            <span className="mid-board-rank">{r}</span>
            <span className="mid-board-name">{answer.name}</span>
            {isYou && <span className="mid-board-tag"> You</span>}
            {isMiddle && <span className="mid-board-zone"> middle</span>}
          </li>
        );
      })}
    </ol>
  );
}
