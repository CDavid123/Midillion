// How a launch looks and feels for a score. One place decides everything, so a better answer is faster, longer and
// louder in every way at once: a poor answer sputters, a dead-centre answer tears off to the right.

export type LaunchProfile = {
  power: number; // 0 to 1
  speed: number; // top speed, screen pixels per second
  ms: number; // how long the flight lasts
  lunge: number; // how far the traveller surges ahead of its place, as a share of the screen width
  lift: number; // how high it leaves the ground, as a share of the screen height
  shake: number; // screen shake at ignition, in screen pixels
  lines: number; // how many speed lines at top speed
  trail: number; // exhaust puffs per second
  isSputter: boolean; // a weak launch: grey smoke instead of sparks
  isBoom: boolean; // a dead-centre launch: flash, shock ring and after-images
};

export const WINDUP_MS = 220; // the crouch before the release

export function launchProfile(power: number): LaunchProfile {
  const p = Math.min(1, Math.max(0, power));
  return {
    power: p,
    speed: Math.round(260 + 2600 * p ** 1.6),
    ms: Math.round(1400 + 1400 * p),
    lunge: 0.02 + 0.16 * p ** 1.5,
    lift: p >= 0.8 ? 0.05 + 0.1 * ((p - 0.8) / 0.2) : 0,
    shake: p >= 0.8 ? Math.round(4 + 8 * ((p - 0.8) / 0.2)) : 0,
    lines: Math.round(8 + 62 * p),
    trail: Math.round(14 + 76 * p),
    isSputter: p < 0.3,
    isBoom: p >= 0.97,
  };
}

/** The whole distance a launch scrolls the world, in screen pixels (its speed curve averages half its top speed). */
export const launchPixels = (profile: LaunchProfile): number => (profile.speed * profile.ms) / 2000;
