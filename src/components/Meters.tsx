// The distance travelled, counted up smoothly to its new value.

import {useEffect, useState} from 'react';
import {launchCovered} from '../lib/physics';

/** `ms` is how long the count takes and `delay` how long it waits, so it can keep time with the flight. */
export function Meters({value, isStill, ms = 900, delay = 0}: {value: number; isStill: boolean; ms?: number; delay?: number}) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (isStill || value === shown) {
      setShown(value);
      return;
    }
    const from = shown;
    const start = performance.now() + delay;
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      setShown(Math.round(from + (value - from) * launchCovered(t)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, isStill]); // eslint-disable-line react-hooks/exhaustive-deps

  return <span aria-label={`${value} metres travelled`}>{shown.toLocaleString('en-US')} m</span>;
}
