// The scrolling scenery (agreed exception: Astryx has no component for a drawn scene). It is decoration, so it is
// hidden from screen readers. It scrolls gently, stops when motion is switched off and pauses in a hidden tab.

import {useEffect, useRef} from 'react';
import type {Biome} from '../data/biomes';
import {drawScene, SCENE_H, SCENE_W} from '../lib/scene';

type Props = {biome: Biome; isStill: boolean};

const SPEED = 14; // scene pixels per second at full speed

export function Scene({biome, isStill}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d');
    if (!ctx) return;
    if (isStill) {
      drawScene(ctx, biome, 0);
      return;
    }
    let frame = 0;
    let last = performance.now();
    let offset = 0;
    const tick = (now: number) => {
      if (!document.hidden) {
        offset += ((now - last) / 1000) * SPEED;
        drawScene(ctx, biome, offset);
      }
      last = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [biome, isStill]);

  return <canvas ref={canvas} className="mid-scene" width={SCENE_W} height={SCENE_H} aria-hidden="true" />;
}
