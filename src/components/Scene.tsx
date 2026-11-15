// The scrolling world that fills the screen (agreed exception: Astryx has no component for a drawn scene), with the
// traveller on it. It is decoration, so it is hidden from screen readers. It scrolls gently, speeds up and shows a
// flame when `burst` is set, stops when motion is off, and pauses in a hidden tab.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {drawScene} from '../lib/scene';

/** `power` is 0 to 1; a new `id` starts a new burst of speed that dies away. */
export type Burst = {id: number; power: number};

type Props = {biome: Biome; isStill: boolean; withTraveller?: boolean; burst?: Burst | null};

const SPEED = 14; // drawing pixels per second when cruising
const BURST_SPEED = 150; // extra pixels per second at full power
const BURST_MS = 1500; // how long a burst takes to fade to about a third
const PIXEL = 3; // roughly how many screen pixels one drawing pixel covers (smaller means finer)

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Scene({biome, isStill, withTraveller = false, burst = null}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({w: 240, h: 135});
  const burstRef = useRef<{power: number; start: number} | null>(null);

  // A new burst starts when its id changes.
  useEffect(() => {
    if (burst) burstRef.current = {power: burst.power, start: performance.now()};
  }, [burst?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the drawing's size in step with the screen: always about PIXEL screen pixels per drawing pixel.
  useEffect(() => {
    const el = canvas.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) return;
      const w = clamp(Math.round(box.width / PIXEL), 150, 520);
      setSize({w, h: clamp(Math.round((w * box.height) / box.width), 110, 560)});
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    if (isStill) {
      drawScene(ctx, biome, 0, size.w, size.h, withTraveller ? {thrust: 0, tick: 0, speed: 0} : undefined);
      return;
    }
    let frame = 0;
    let last = performance.now();
    let offset = 0;
    let tick = 0;
    const loop = (now: number) => {
      if (!document.hidden) {
        const b = burstRef.current;
        const extra = b ? b.power * Math.exp(-(now - b.start) / BURST_MS) : 0;
        const speed = Math.min(1, extra);
        offset += ((now - last) / 1000) * (SPEED + BURST_SPEED * extra);
        tick += 1;
        drawScene(ctx, biome, offset, size.w, size.h, withTraveller ? {thrust: extra > 0.03 ? extra : 0, tick, speed} : undefined);
      }
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [biome, isStill, size, withTraveller]);

  return <canvas ref={canvas} className="mid-scene" width={size.w} height={size.h} aria-hidden="true" />;
}
