// The scrolling scenery (agreed exception: Astryx has no component for a drawn scene). It is decoration, so it is
// hidden from screen readers. It scrolls gently, stops when motion is switched off and pauses in a hidden tab.

import {useEffect, useRef, useState} from 'react';
import type {Biome} from '../data/biomes';
import {drawScene} from '../lib/scene';

type Props = {biome: Biome; isStill: boolean};

const SPEED = 14; // scene pixels per second at full speed
const LOGICAL_W = 200; // the scene is always this many pixels wide; its height follows the box so nothing is cropped

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export function Scene({biome, isStill}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [height, setHeight] = useState(80);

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
      drawScene(ctx, biome, 0, LOGICAL_W, height);
      return;
    }
    let frame = 0;
    let last = performance.now();
    let offset = 0;
    const tick = (now: number) => {
      if (!document.hidden) {
        offset += ((now - last) / 1000) * SPEED;
        drawScene(ctx, biome, offset, LOGICAL_W, height);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [biome, isStill, height]);

  return <canvas ref={canvas} className="mid-scene" width={LOGICAL_W} height={height} aria-hidden="true" />;
}
