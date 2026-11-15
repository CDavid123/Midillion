// The distance travelled, counted up smoothly to its new value.

import {useEffect, useState} from 'react';

export function Meters({value, isStill}: {value: number; isStill: boolean}) {
  const [shown, setShown] = useState(value);

  useEffect(() => {
    if (isStill || value === shown) {
      setShown(value);
      return;
    }
    const from = shown;
    const start = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / 900);
      setShown(Math.round(from + (value - from) * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, isStill]); // eslint-disable-line react-hooks/exhaustive-deps

  return <span aria-label={`${value} metres travelled`}>{shown.toLocaleString('en-US')} m</span>;
}
