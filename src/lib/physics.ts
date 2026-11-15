// Small pieces of motion maths for the world: easing a speed toward a target, wrapping a scroll position, and a hop.

/** Moves `value` toward `target`, smoothly, whatever the frame time. `rate` is how fast (per second). */
export function approach(value: number, target: number, dt: number, rate: number): number {
  return target + (value - target) * Math.exp(-rate * dt);
}

/** `v` wrapped into 0 up to (not including) `m`, for any sign of `v`. */
export const wrap = (v: number, m: number): number => ((v % m) + m) % m;

export type Hop = {y: number; v: number}; // y is the height above the ground (0 on the ground), v the upward speed

const GRAVITY = 2600; // screen pixels per second squared

/** Advances a hop by `dt` seconds; it lands at y = 0 and stays there. */
export function stepHop(h: Hop, dt: number): Hop {
  if (h.y <= 0 && h.v <= 0) return {y: 0, v: 0};
  const v = h.v - GRAVITY * dt;
  const y = h.y + h.v * dt - 0.5 * GRAVITY * dt * dt;
  return y <= 0 ? {y: 0, v: 0} : {y, v};
}

/** The length of a speed streak for the world's speed: none when slow, longer the faster it goes. */
export const streakLength = (speed: number): number => (speed < 250 ? 0 : Math.min(260, (speed - 250) * 0.18));
