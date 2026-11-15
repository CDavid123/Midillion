// The scrolling world that fills the screen (agreed exception: Astryx has no component for a drawn scene), with the
// traveller on it. It is decoration, so it is hidden from screen readers. The art is built once and slid along each
// frame, so it is smooth. Idle, the world only creeps. A launch (`burst`) is handed to the world, which winds up and
// flies as far and as wildly as the score deserves. The traveller hops as you type and when you tap the world.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {domSurface} from '../lib/layers';
import {markersFor} from '../lib/markers';
import {TRANSITION_MS, World} from '../lib/world';

/** `power` is 0 to 1; a new `id` starts a new launch. `from` and `gain` are metres, for the roadside markers. */
export type Burst = {id: number; power: number; from?: number; gain?: number; goal?: number};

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
const HOP_POWER = 520;
const TAP_POWER = 900;

export function Scene({biome, richness, isStill, withTraveller = false, burst = null, charge = 0, hop = 0}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const world = useRef<World | null>(null);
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
    if (!burst || burst.power <= 0 || isStill) return;
    const {power, from = 0, gain = 0, goal = 0} = burst;
    world.current?.launch({power, metres: gain, markers: gain > 0 ? markersFor(from, gain, goal) : undefined}, performance.now());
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
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000)); // the first frame's clock can be a hair behind
      last = now;
      if (!document.hidden) {
        w.step(dt, CRUISE, now);
        w.render(ctx, {thrust: chargeRef.current * 0.19, withTraveller});
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [isStill, withTraveller, size]);

  return <canvas ref={canvas} className="mid-scene" aria-hidden="true" onPointerDown={() => world.current?.jump(TAP_POWER)} />;
}
