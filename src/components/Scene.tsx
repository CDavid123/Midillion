// The scrolling world that fills the screen (agreed exception: Astryx has no component for a drawn scene), with the
// traveller on it. It is decoration, so it is hidden from screen readers. The world never stops scrolling gently; it
// speeds up with a flame when `burst` is set. When the biome changes, the new biome slides in from the right while the
// world rushes past. It stops when motion is off and pauses in a hidden tab.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {drawBack, drawFront, drawTravellerOn} from '../lib/scene';

/** `power` is 0 to 1; a new `id` starts a new burst of speed that dies away. */
export type Burst = {id: number; power: number};

type Props = {biome: Biome; richness: number; isStill: boolean; withTraveller?: boolean; burst?: Burst | null};

export const TRAVEL_MS = 1800; // how long the next biome takes to slide in

const SPEED = 14; // drawing pixels per second when cruising
const BURST_SPEED = 150; // extra pixels per second at full power
const TRAVEL_BOOST = 0.55; // how fast the world rushes past while the next biome slides in (a share of a full burst)
const BURST_MS = 1500; // how long a burst takes to fade to about a third
const PIXEL = 3; // roughly how many screen pixels one drawing pixel covers (smaller means finer)

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

type Look = {biome: Biome; richness: number};

export function Scene({biome, richness, isStill, withTraveller = false, burst = null}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({w: 240, h: 135});
  const burstRef = useRef<{power: number; start: number} | null>(null);
  const offsetRef = useRef(0);
  const tickRef = useRef(0);
  const target = useRef<Look>({biome, richness});
  const transition = useRef<{from: Look; start: number} | null>(null);

  // A new burst starts when its id changes.
  useEffect(() => {
    if (burst) burstRef.current = {power: burst.power, start: performance.now()};
  }, [burst?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // A new biome slides in over the old one.
  useEffect(() => {
    const previous = target.current;
    if (previous.biome.id !== biome.id && !isStill) transition.current = {from: previous, start: performance.now()};
    target.current = {biome, richness};
  }, [biome, richness, isStill]);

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
    const {w, h} = size;

    const paint = (look: Look, offset: number, tick: number, clipFrom: number | null) => {
      if (clipFrom !== null) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipFrom, 0, w - clipFrom, h);
        ctx.clip();
      }
      drawBack(ctx, look.biome, look.richness, offset, w, h, tick);
      if (clipFrom !== null) ctx.restore();
    };
    const paintFront = (look: Look, offset: number, tick: number, clipFrom: number | null) => {
      if (clipFrom !== null) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(clipFrom, 0, w - clipFrom, h);
        ctx.clip();
      }
      drawFront(ctx, look.biome, look.richness, offset, w, h, tick);
      if (clipFrom !== null) ctx.restore();
    };

    if (isStill) {
      const look = target.current;
      paint(look, 0, 0, null);
      if (withTraveller) drawTravellerOn(ctx, w, h, {thrust: 0, tick: 0, speed: 0});
      paintFront(look, 0, 0, null);
      return;
    }

    let frame = 0;
    let last = performance.now();
    const loop = (now: number) => {
      if (!document.hidden) {
        const b = burstRef.current;
        const burstExtra = b ? b.power * Math.exp(-(now - b.start) / BURST_MS) : 0;
        const t = transition.current;
        const progress = t ? clamp((now - t.start) / TRAVEL_MS, 0, 1) : 1;
        if (t && progress >= 1) transition.current = null;
        const extra = Math.max(burstExtra, t ? TRAVEL_BOOST : 0);
        offsetRef.current += ((now - last) / 1000) * (SPEED + BURST_SPEED * extra);
        tickRef.current += 1;
        const offset = offsetRef.current;
        const tick = tickRef.current;
        const edge = Math.round(w * (1 - progress)); // the new biome fills everything to the right of this

        if (t && progress < 1) {
          paint(t.from, offset, tick, null);
          paint(target.current, offset, tick, edge);
        } else {
          paint(target.current, offset, tick, null);
        }
        if (withTraveller) drawTravellerOn(ctx, w, h, {thrust: burstExtra > 0.03 ? burstExtra : 0, tick, speed: Math.min(1, extra)});
        if (t && progress < 1) {
          paintFront(t.from, offset, tick, null);
          paintFront(target.current, offset, tick, edge);
        } else {
          paintFront(target.current, offset, tick, null);
        }
      }
      last = now;
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, [isStill, size, withTraveller]);

  return <canvas ref={canvas} className="mid-scene" width={size.w} height={size.h} aria-hidden="true" />;
}
