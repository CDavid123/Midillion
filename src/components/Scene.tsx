// The scrolling world that fills the screen (agreed exception: Astryx has no component for a drawn scene), with the
// traveller on it. It is decoration, so it is hidden from screen readers. The art is built once and slid along each
// frame, so it is smooth. Idle, the world only creeps. A launch (`burst`) eases the world up to a rush with speed streaks
// and a big flame, then eases it back down. The traveller hops as you type and when you tap the world.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {domSurface} from '../lib/layers';
import {TRANSITION_MS, World} from '../lib/world';

/** `power` is 0 to 1; a new `id` starts a new launch. */
export type Burst = {id: number; power: number};

type Props = {
  biome: Biome;
  richness: number;
  isStill: boolean;
  withTraveller?: boolean;
  burst?: Burst | null;
  /** 0 to 1: how much of an answer has been typed; the flame warms up as it grows. */
  charge?: number;
  /** A number that goes up each time the player types; each change makes the traveller hop. */
  hop?: number;
};

export const TRAVEL_MS = TRANSITION_MS;

const CRUISE = 34; // screen pixels per second when idle: the world only creeps
const FLY_SPEED = 1500; // extra pixels per second at the start of a full-power launch
const TRAVEL_SPEED = 700; // how fast the world rushes while the next biome slides in
const FLY_MS = 1500; // how long a launch takes to fade to about a third
const HOP_POWER = 520;
const TAP_POWER = 900;

export function Scene({biome, richness, isStill, withTraveller = false, burst = null, charge = 0, hop = 0}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
  const burstRef = useRef<{power: number; start: number} | null>(null);
  const chargeRef = useRef(0);
  chargeRef.current = charge;
  const [size, setSize] = useState(0); // a counter that changes when the screen size does, to redraw

  // The world and its size.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const w = new World(domSurface, {biome, richness});
    world.current = w;
    const measure = () => {
      const box = el.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      el.width = Math.round(box.width);
      el.height = Math.round(box.height);
      w.resize(el.width, el.height);
      setSize((n) => n + 1);
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // A new biome slides in over the old one.
  useEffect(() => {
    world.current?.setLook({biome, richness}, performance.now());
  }, [biome, richness]);

  // The traveller hops as the player types.
  useEffect(() => {
    if (hop > 0) world.current?.jump(HOP_POWER);
  }, [hop]);

  // A new launch.
  useEffect(() => {
    if (burst) burstRef.current = {power: burst.power, start: performance.now()};
  }, [burst?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const el = canvas.current;
    const w = world.current;
    const ctx = el?.getContext('2d');
    if (!el || !w || !ctx || size === 0) return;
    if (isStill) {
      w.render(ctx, {thrust: 0, withTraveller});
      return;
    }
    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        const b = burstRef.current;
        const fade = b ? Math.exp(-Math.max(0, now - b.start) / FLY_MS) : 0;
        // Even a poor answer gives a clear push; a perfect one gives a much bigger one.
        const launch = b ? (0.3 + 0.7 * b.power) * fade : 0;
        const travelling = w.transitioning;
        const target = CRUISE + Math.max(launch * FLY_SPEED, travelling ? TRAVEL_SPEED : 0);
        w.step(dt, target, now);
        const thrust = Math.max(launch, travelling ? 0.35 : 0);
        w.render(ctx, {thrust: thrust > 0.04 ? thrust : chargeRef.current * 0.19, withTraveller});
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [isStill, withTraveller, size]);

  return <canvas ref={canvas} className="mid-scene" aria-hidden="true" onPointerDown={() => world.current?.jump(TAP_POWER)} />;
}
