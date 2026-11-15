// "Next trip in 07:42:10", counting down to the player's local midnight. When the day changes the page reloads into it.

import {useEffect, useState} from 'react';
import {Text} from '@astryxdesign/core/Text';
import {dayNumber, msUntilMidnight} from '../lib/day';

function format(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
}

export function Countdown() {
  const [left, setLeft] = useState(msUntilMidnight());
  useEffect(() => {
    const startDay = dayNumber();
    const id = setInterval(() => {
      setLeft(msUntilMidnight());
      if (dayNumber() !== startDay) window.location.reload();
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return <Text color="secondary">Next trip in {format(left)}</Text>;
}
