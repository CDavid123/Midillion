// A verdict icon: a small grid of coloured squares drawn as an SVG, crisp at any size.

import {ICON_SIZE, iconPixels} from '../lib/icons';
import type {IconName} from '../lib/verdict';

export function PixelIcon({icon}: {icon: IconName}) {
  const grid = iconPixels(icon);
  return (
    <svg viewBox={`0 0 ${ICON_SIZE} ${ICON_SIZE}`} shape-rendering="crispEdges" aria-hidden="true" className="mid-icon">
      {grid.flatMap((row, y) => row.map((color, x) => (color ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill={color} /> : null)))}
    </svg>
  );
}
