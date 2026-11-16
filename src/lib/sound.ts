// Midillion's own sounds: WebAudio only, written for this game. Silent until the first tap; the mute choice lives in
// the settings. Notes come from a D minor pentatonic scale.

import {loadSettings, saveSettings} from './settings';
import type {Store} from './settings';

const MASTER = 0.2;
const SCALE = [147, 175, 196, 220, 262, 294, 349, 392, 440, 523]; // D3 F3 G3 A3 C4 D4 F4 G4 A4 C5

export function isMuted(store?: Store | null): boolean {
  return !loadSettings(store).sound;
}

export function setMuted(muted: boolean, store?: Store | null): void {
  saveSettings({...loadSettings(store), sound: !muted}, store);
}

let ctx: AudioContext | null = null;

export function unlock(): void {
  if (!ctx && typeof AudioContext !== 'undefined') ctx = new AudioContext();
  void ctx?.resume();
}

function tone(freq: number, delay: number, length: number, type: OscillatorType, gain: number, endFreq?: number): void {
  if (!ctx || isMuted()) return;
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, t + length);
  g.gain.setValueAtTime(gain * MASTER, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(g).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + length + 0.02);
}

// An answer is sent.
export function submit(): void {
  tone(SCALE[5]!, 0, 0.06, 'square', 0.5);
  tone(SCALE[7]!, 0.06, 0.08, 'square', 0.5);
}

// The reveal: a rising run of notes, longer for a better score, then the launch sweep, which climbs higher and lasts
// longer the better the answer. A dead-centre answer adds a low thump as it takes off.
export function reveal(score: number): void {
  const p = score / 100;
  const steps = Math.max(2, Math.round(p * 7));
  for (let i = 0; i < steps; i++) tone(SCALE[Math.min(9, 2 + i)]!, i * 0.03, 0.1, 'triangle', 0.6);
  const at = 0.22; // the wind-up
  if (p < 0.3) {
    tone(90, at, 0.12, 'sawtooth', 0.35, 60);
    tone(80, at + 0.18, 0.1, 'sawtooth', 0.25, 55);
  } else {
    tone(110, at, 0.5 + p * 1.3, 'sawtooth', 0.3 + p * 0.4, 160 + score * 9);
  }
  if (score >= 97) tone(70, at, 0.5, 'sine', 1.6, 38);
}

// One tick per second while the clock is in its last ten seconds; the last three are higher.
export function tick(left: number): void {
  tone(left <= 3 ? SCALE[8]! : SCALE[5]!, 0, 0.05, 'square', 0.35);
}
