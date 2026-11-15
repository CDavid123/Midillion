// Midillion's own sounds: WebAudio only, written for this game. Silent until the first tap; the mute choice is saved.
// Notes come from a D minor pentatonic scale.

const KEY = 'midillion-muted';
const MASTER = 0.2;
const SCALE = [147, 175, 196, 220, 262, 294, 349, 392, 440, 523]; // D3 F3 G3 A3 C4 D4 F4 G4 A4 C5

type Store = Pick<Storage, 'getItem' | 'setItem'>;
const defaultStore = (): Store | null => (typeof localStorage !== 'undefined' ? localStorage : null);

export function isMuted(store: Store | null = defaultStore()): boolean {
  try {
    return store?.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean, store: Store | null = defaultStore()): void {
  try {
    store?.setItem(KEY, muted ? '1' : '0');
  } catch {
    // Storage can be blocked; the choice then lasts only for this page.
  }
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

// The reveal: a rising run of notes, longer for a better score, then the launch sweep.
export function reveal(score: number): void {
  const steps = Math.max(2, Math.round((score / 100) * 7));
  for (let i = 0; i < steps; i++) tone(SCALE[Math.min(9, 2 + i)]!, i * 0.07, 0.12, 'triangle', 0.6);
  tone(110, steps * 0.07, 0.9, 'sawtooth', 0.3 + (score / 100) * 0.4, 110 + score * 6);
}
