// The scrolling scenery with the traveller on it (agreed exception: Astryx has no component for a drawn scene).
// It is decoration, so it is hidden from screen readers. It scrolls gently, speeds up and shows a flame when
// `burst` is set, stops when motion is off, and pauses in a hidden tab.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {drawScene} from '../lib/scene';

/** `power` is 0 to 1; a new `id` starts a new burst of speed that dies away. */
export type Burst = {id: number; power: number};

type Props = {biome: Biome; isStill: boolean; withTraveller?: boolean; burst?: Burst | null};

const SPEED = 14; // scene pixels per second when cruising
const BURST_SPEED = 130; // extra pixels per second at full power
const BURST_MS = 1500; // how long a burst takes to fade to about a third
const LOGICAL_W = 200; // the scene is always this many pixels wide; its height follows the box so nothing is cropped

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Scene({biome, isStill, withTraveller = false, burst = null}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [height, setHeight] = useState(80);
  const burstRef = useRef<{power: number; start: number} | null>(null);

  // A new burst starts when its id changes.
  useEffect(() => {
    if (burst) burstRef.current = {power: burst.power, start: performance.now()};
  }, [burst?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Keep the drawing's height in step with the box it is shown in.
  useEffect(() => {
    const el = canvas.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const measure = () => {
      const box = el.getBoundingClientRect();
      if (box.width > 0) setHeight(clamp(Math.round((LOGICAL_W * box.height) / box.width), 56, 140));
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
      drawScene(ctx, biome, 0, LOGICAL_W, height, withTraveller ? {thrust: burst ? burst.power : 0, tick: 0} : undefined);
      return;
    }
    let frame = 0;
    let last = performance.now();
    let offset = 0;
    let tick = 0;
    const loop = (now: number) => {
      if (!document.hidden) {
        const b = burstRef.current;
        const fade = b ? Math.exp(-(now - b.start) / BURST_MS) : 0;
        const extra = b ? b.power * fade : 0;
        offset += ((now - last) / 1000) * (SPEED + BURST_SPEED * extra);
        tick += 1;
        drawScene(ctx, biome, offset, LOGICAL_W, height, withTraveller ? {thrust: extra > 0.03 ? extra : 0, tick} : undefined);
      }
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [biome, isStill, height, withTraveller, burst?.power]); // eslint-disable-line react-hooks/exhaustive-deps

  return <canvas ref={canvas} className="mid-scene" width={LOGICAL_W} height={height} aria-hidden="true" />;
}
