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

export const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
export const smoothstep = (t: number): number => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};

const STAGGER = 0.5; // how much of a biome change is spent waiting for the far layers to go first

/** How far layer `layer` (0 is the sky, the last is the ground) has changed when the whole change is at `p`. Far layers lead. */
export function layerProgress(p: number, layer: number, count: number): number {
  const start = count > 1 ? (layer / (count - 1)) * STAGGER : 0;
  return smoothstep((p - start) / (1 - STAGGER));
}

const ATTACK = 0.14; // the share of a launch spent getting up to speed

/** The speed of a launch at `t` (0 to 1 of its length), as a share of its top speed: a quick rise, then a long ease down. */
export function launchShape(t: number): number {
  if (t <= 0 || t >= 1) return 0;
  return t < ATTACK ? smoothstep(t / ATTACK) : 1 - smoothstep((t - ATTACK) / (1 - ATTACK));
}

/** The share of a launch's whole distance covered by `t` (0 to 1): the exact integral of `launchShape`, from 0 to 1. */
export function launchCovered(t: number): number {
  const c = clamp01(t);
  const area = (u: number) => u * u * u - (u * u * u * u) / 2; // integral of smoothstep
  const done = c < ATTACK ? ATTACK * area(c / ATTACK) : ATTACK * 0.5 + (1 - ATTACK) * ((c - ATTACK) / (1 - ATTACK) - area((c - ATTACK) / (1 - ATTACK)));
  return done / 0.5;
}
