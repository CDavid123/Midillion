// The moving world. It keeps the position and speed of the scroll, builds the pieces once (see layers.ts) and each frame
// only slides them along at their own speeds, so it stays smooth and light. Speed eases toward a target instead of
// jumping, which is what makes a launch feel like a launch. When the biome changes, the new one slides in over the old.

import type {Biome} from '../data/biomes';
import {drawCreature, CREATURE_H} from './creature';
import {buildAll, groundHeight, hash, PERIOD, TILE, unitFor} from './layers';
import type {Built, MakeSurface} from './layers';
import {drawParticles} from './particles';
import {approach, stepHop, streakLength, wrap} from './physics';
import type {Hop} from './physics';

export const S = 3; // screen pixels per drawing pixel: the size of one "pixel" of the art
export const TRANSITION_MS = 1800;
const SPEEDS = [0.08, 0.2, 0.45, 1]; // hill layers, far to near, as a share of the world speed
const BLADE_SPEED = 1.6;

export type Look = {biome: Biome; richness: number};
export type RenderOptions = {thrust: number; withTraveller: boolean};

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

export class World {
  w = 0;
  h = 0;
  wl = 0;
  hl = 0;
  offset = 0; // how far the world has scrolled, in screen pixels
  velocity = 0; // screen pixels per second
  tick = 0;
  time = 0; // seconds
  transitionProgress = 0; // how far the biome change has got, 0 to 1
  private hop: Hop = {y: 0, v: 0};
  private cache = new Map<string, Built>();
  private from: Look | null = null;
  private t0 = 0;

  constructor(private make: MakeSurface, private look: Look) {}

  resize(w: number, h: number): void {
    this.w = w;
    this.h = h;
    this.wl = Math.ceil(w / S);
    this.hl = Math.ceil(h / S);
    this.cache.clear();
  }

  private built(look: Look): Built {
    const key = `${look.biome.id}:${Math.round(look.richness * 6)}`;
    let b = this.cache.get(key);
    if (!b) {
      b = buildAll(this.make, look.biome, look.richness, this.wl, this.hl);
      this.cache.set(key, b);
    }
    return b;
  }

  /** Changes the look. A different biome slides in over the old one; the same biome just updates quietly. */
  setLook(look: Look, nowMs: number): void {
    if (look.biome.id !== this.look.biome.id && this.w > 0) {
      this.from = this.look;
      this.t0 = nowMs;
      this.transitionProgress = 0;
    }
    this.look = look;
    if (this.w > 0) this.built(look);
  }

  get transitioning(): boolean {
    return this.from !== null;
  }

  /** A hop of the traveller; ignored while it is already in the air. `power` is the upward speed in pixels per second. */
  jump(power: number): void {
    if (this.hop.y <= 0 && this.hop.v <= 0) this.hop = {y: 0.01, v: power};
  }

  get hopHeight(): number {
    return this.hop.y;
  }

  step(dt: number, targetVelocity: number, nowMs: number): void {
    this.velocity = approach(this.velocity, targetVelocity, dt, 5);
    this.offset += this.velocity * dt;
    this.time += dt;
    this.tick += 1;
    this.hop = stepHop(this.hop, dt);
    if (this.from) {
      this.transitionProgress = clamp((nowMs - this.t0) / TRANSITION_MS, 0, 1);
      if (this.transitionProgress >= 1) this.from = null;
    }
  }

  render(ctx: CanvasRenderingContext2D, o: RenderOptions): void {
    if (this.w <= 0) return;
    ctx.imageSmoothingEnabled = false;
    const transitioning = this.from !== null;
    const edge = Math.round(this.w * (1 - this.transitionProgress));

    if (this.from && transitioning) {
      this.drawBack(ctx, this.from, null);
      this.drawBack(ctx, this.look, edge);
    } else {
      this.drawBack(ctx, this.look, null);
    }
    if (o.withTraveller) this.drawTraveller(ctx, o.thrust);
    if (this.from && transitioning) {
      this.drawFront(ctx, this.from, null);
      this.drawFront(ctx, this.look, edge);
    } else {
      this.drawFront(ctx, this.look, null);
    }
    this.drawStreaks(ctx);
  }

  private clipFrom(ctx: CanvasRenderingContext2D, x: number | null): void {
    ctx.save();
    if (x !== null) {
      ctx.beginPath();
      ctx.rect(x, 0, this.w - x, this.h);
      ctx.clip();
    }
  }

  private drawBack(ctx: CanvasRenderingContext2D, look: Look, clipX: number | null): void {
    const b = this.built(look);
    const {w, h} = this;
    const u = unitFor(this.hl);
    const top = h - this.hl * S; // the drawing is a little taller than the screen; keep the bottom aligned
    this.clipFrom(ctx, clipX);

    ctx.drawImage(b.sky.canvas, 0, top, this.wl * S, this.hl * S);

    // Clouds drift all the time, a little faster when the world rushes.
    const clouds = 2 + Math.round(3 * look.richness);
    for (let k = 0; k < clouds; k++) {
      const sprite = b.clouds[k % b.clouds.length]!;
      const span = w + 260;
      const x = wrap(k * (w / clouds) + k * 61 - this.offset * 0.05 - this.time * 6, span) - 130;
      const y = Math.round(h * (0.07 + (k % 3) * 0.075));
      ctx.drawImage(sprite.canvas, Math.round(x), y, sprite.canvas.width * S, sprite.canvas.height * S);
    }

    // Birds.
    ctx.fillStyle = 'rgba(42, 42, 58, 0.7)';
    const birds = 1 + Math.round(3 * look.richness);
    for (let i = 0; i < birds; i++) {
      const bx = Math.round(wrap(w * (0.15 + i * 0.27) - this.offset * (0.12 + i * 0.02) - this.time * (14 + i * 3), w + 80) - 40);
      const by = Math.round(h * (0.15 + i * 0.045) + Math.sin(this.time * 2 + i * 2) * 6);
      const up = Math.floor(this.time * 7 + i) % 2 === 0;
      const q = u * S;
      ctx.fillRect(bx, by + (up ? 0 : q), 2 * q, q);
      ctx.fillRect(bx + 2 * q, by + (up ? q : 0), 2 * q, q);
      ctx.fillRect(bx + 4 * q, by + (up ? 0 : q), 2 * q, q);
    }

    // Hills, far to near.
    const stripW = PERIOD * S;
    b.layers.forEach((layer, i) => {
      const shift = wrap(this.offset * SPEEDS[i]!, stripW);
      for (let x = -shift; x < w; x += stripW) ctx.drawImage(layer.canvas, Math.round(x), top, stripW, this.hl * S);
    });

    // Ground.
    const gh = groundHeight(this.hl);
    const tileW = TILE * S;
    const gshift = wrap(this.offset, tileW);
    for (let x = -gshift; x < w; x += tileW) ctx.drawImage(b.ground.canvas, Math.round(x), h - gh * S, tileW, gh * S);
    ctx.restore();
  }

  private drawFront(ctx: CanvasRenderingContext2D, look: Look, clipX: number | null): void {
    const b = this.built(look);
    const {w, h} = this;
    this.clipFrom(ctx, clipX);
    const bh = b.blades.canvas.height * S;
    const tileW = TILE * S;
    const shift = wrap(this.offset * BLADE_SPEED, tileW);
    for (let x = -shift; x < w; x += tileW) ctx.drawImage(b.blades.canvas, Math.round(x), h - bh, tileW, bh);
    drawParticles(ctx, look.biome.particles, look.biome.accent, this.offset, this.tick, w, h, S, look.richness);
    ctx.restore();
  }

  private drawTraveller(ctx: CanvasRenderingContext2D, thrust: number): void {
    const s = S * unitFor(this.hl);
    const groundTop = this.h - groundHeight(this.hl) * S;
    const x = Math.round(this.w * 0.2);
    const y = Math.round(groundTop - (CREATURE_H - 3) * s - this.hop.y);
    // A hop without thrust still tucks the legs and lights a small flame.
    const shown = thrust > 0.2 ? thrust : this.hop.y > 0 ? 0.21 : thrust;
    // The legs step with the distance covered; the flame and the blink follow the frame count.
    drawCreature(ctx, x, y, shown, this.tick, s, 0, {
      stepTick: Math.floor(this.offset / 2),
      shadowY: groundTop + 2 * s,
    });
  }

  // Thin white streaks racing past when the world is going fast: the clearest sign you are really moving.
  private drawStreaks(ctx: CanvasRenderingContext2D): void {
    const len = streakLength(this.velocity);
    if (len <= 0) return;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    for (let i = 0; i < 28; i++) {
      const y = this.h * 0.08 + hash(i, 21) * this.h * 0.74;
      const x = wrap(hash(i, 22) * (this.w + len) - this.offset * 2.2, this.w + len) - len;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(len * (0.45 + hash(i, 23) * 0.8)), S);
    }
  }
}
