// One rule for "should things move": the Settings choice wins, "like my device" follows the system.

import {loadSettings} from './settings';
import type {Motion} from './settings';

export function reducedMotion(setting: Motion, deviceWantsLess: boolean): boolean {
  if (setting === 'less') return true;
  if (setting === 'full') return false;
  return deviceWantsLess;
}

export function reducedMotionNow(): boolean {
  const device = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  return reducedMotion(loadSettings().motion, device);
}
