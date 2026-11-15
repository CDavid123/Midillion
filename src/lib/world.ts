// The moving world. It keeps the position and speed of the scroll, builds the pieces once (see layers.ts) and each frame
// only slides them along at their own speeds, so it stays smooth and light.
// - A biome change comes over the horizon: the sky blends first, then each layer of land arrives from the right through
//   a soft seam, far layers before near ones.
// - A launch (see launch.ts) winds up, then follows an exact speed curve, so the traveller lands at a known spot and the
//   flags standing by the road show how far the answer carried it. Everything about it grows with the score.

import type {Biome} from '../data/biomes';
import {drawCreature, CREATURE_H, CREATURE_W} from './creature';
import {Fx} from './fx';
import {launchPixels, launchProfile, WINDUP_MS} from './launch';
import type {LaunchProfile} from './launch';
import {buildAll, groundHeight, hash, PERIOD, ridgeY, TILE, unitFor} from './layers';
import type {Built, MakeSurface} from './layers';
import type {Marker} from './markers';
import {drawParticles} from './particles';
import {approach, clamp01, launchCovered, launchShape, layerProgress, smoothstep, stepHop, wrap} from './physics';
import type {Hop} from './physics';

export const S = 3; // screen pixels per drawing pixel: the size of one "pixel" of the art
export const TRANSITION_MS = 2600;
const TRAVEL_SPEED = 760; // how fast the world rushes at the middle of a biome change
const BACK_SPEED = 0.03;
const SPEEDS = [0.08, 0.2, 0.45, 1]; // hill layers, far to near, as a share of the world speed
const BLADE_SPEED = 1.6;
const FORE_SPEED = 2.6;
const PARTS = 7; // the parts that change one after another: sky, far skyline, four hill layers, ground
const FEATHER = 0.28; // width of the soft seam of a biome change, as a share of the screen
const SLICES = 16;
const HOME = 0.2; // where the traveller stands, as a share of the screen width
const INK = '#2a2a3a';

export type Look = {biome: Biome; richness: number};
export type RenderOptions = {thrust: number; withTraveller: boolean};
export type LaunchInput = {power: number; markers?: readonly Marker[]; metres?: number};

type Launch = {profile: LaunchProfile; t0: number; offset0: number; px: number; released: boolean; input: LaunchInput};
type Placed = Marker & {at: number}; // `at` is the scroll offset at which the marker stands beside the traveller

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
  lunge = 0; // how far the traveller is ahead of its place, screen pixels
  lift = 0; // how high the launch carries it, screen pixels
  shake = 0;
  flash = 0;
  private hop: Hop = {y: 0, v: 0};
  private cache = new Map<string, Built>();
  private from: Look | null = null;
  private t0 = 0;
  private current: Launch | null = null;
  private crouch = 0;
  private ring = -1; // seconds since the shock ring started, or -1
  private emit = 0;
  private wasUp = false;
  private placed: Placed[] = [];
  private markerAlpha = 1; // the markers of the last launch fade away when the world moves on
  private fx = new Fx();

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

  /** Changes the look. A different biome arrives over the horizon; the same biome just updates quietly. */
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

  /** Starts a launch: a short wind-up, then the flight. */
  launch(input: LaunchInput, nowMs: number): void {
    if (input.power <= 0) return;
    const profile = launchProfile(input.power);
    this.current = {profile, t0: nowMs, offset0: 0, px: launchPixels(profile), released: false, input};
    this.placed = [];
    this.markerAlpha = 1;
  }

  get launching(): boolean {
    return this.current !== null;
  }

  private get q(): number {
    return S * unitFor(this.hl);
  }

  private get groundTop(): number {
    return this.h - groundHeight(this.hl) * S;
  }

  private get homeX(): number {
    return Math.round(this.w * HOME);
  }

  step(dt: number, baseVelocity: number, nowMs: number): void {
    const before = this.offset;
    const L = this.current;
    let lungeTarget = 0;
    let liftTarget = 0;
    let shape = 0;

    if (L) {
      const t = (nowMs - L.t0 - WINDUP_MS) / L.profile.ms;
      if (t < 0) {
        // Wind-up: slow to a stop, crouch and lean back.
        this.crouch = smoothstep((nowMs - L.t0) / WINDUP_MS);
        this.velocity = approach(this.velocity, 0, dt, 14);
        this.offset += this.velocity * dt;
        lungeTarget = -this.crouch * 5 * this.q;
      } else if (t < 1) {
        if (!L.released) this.release(L);
        shape = launchShape(t);
        this.offset = L.offset0 + L.px * launchCovered(t);
        this.velocity = L.profile.speed * shape;
        this.crouch = 0;
        lungeTarget = L.profile.lunge * this.w * Math.sqrt(shape);
        liftTarget = t < 0.78 ? L.profile.lift * this.h : 0;
        this.exhaust(L.profile, shape, dt);
      } else {
        if (!L.released) this.release(L);
        this.offset = L.offset0 + L.px;
        this.velocity = 0;
        this.current = null;
      }
    } else {
      const travel = this.from ? TRAVEL_SPEED * Math.sin(Math.PI * this.transitionProgress) ** 0.6 : 0;
      this.velocity = approach(this.velocity, Math.max(baseVelocity, travel), dt, 5);
      this.offset += this.velocity * dt;
    }

    this.lunge = approach(this.lunge, lungeTarget, dt, lungeTarget < this.lunge ? 2.6 : 9);
    this.lift = approach(this.lift, liftTarget, dt, 4.5);
    if (this.lift > 8) this.wasUp = true;
    else if (this.wasUp && this.lift < 3) {
      this.wasUp = false;
      this.dust(12, 220); // the skid as it touches down
    }
    if (this.from && !L && this.placed.length > 0) {
      this.markerAlpha -= dt * 3;
      if (this.markerAlpha <= 0) this.placed = [];
    }
    this.shake *= Math.exp(-7 * dt);
    this.flash *= Math.exp(-13 * dt);
    if (this.ring >= 0) this.ring = this.ring > 0.55 ? -1 : this.ring + dt;

    this.time += dt;
    this.tick += 1;
    this.hop = stepHop(this.hop, dt);
    this.fx.step(dt, this.offset - before);
    if (this.from) {
      this.transitionProgress = clamp01((nowMs - this.t0) / TRANSITION_MS);
      if (this.transitionProgress >= 1) this.from = null;
    }
  }

  // The moment of release: place the roadside markers, kick up dust, and for strong launches shake and flash.
  private release(L: Launch): void {
    L.released = true;
    L.offset0 = this.offset;
    const {markers, metres} = L.input;
    if (markers && metres && metres > 0) {
      const perMetre = L.px / metres;
      this.placed = markers.map((m) => ({...m, at: L.offset0 + m.metres * perMetre}));
    }
    this.dust(L.profile.isSputter ? 5 : 8 + Math.round(10 * L.profile.power), 120 + 260 * L.profile.power);
    this.shake = L.profile.shake;
    if (L.profile.isBoom) {
      this.flash = 1;
      this.ring = 0;
    }
  }

  private dust(count: number, spread: number): void {
    const color = this.look.biome.snow ? '#ffffff' : '#efe2c4';
    const x = this.homeX + this.lunge + 4 * this.q;
    for (let i = 0; i < count; i++) {
      this.fx.add({
        x: x + hash(i, this.tick) * 10 * this.q,
        y: this.groundTop - hash(i, 51) * 3 * this.q,
        vx: -spread * (0.3 + hash(i, 52)),
        vy: -(20 + hash(i, 53) * 90),
        life: 0.45 + hash(i, 54) * 0.5,
        size: (1 + hash(i, 55) * 2) * this.q,
        grow: 10,
        color,
      });
    }
  }

  // The trail behind the thruster: sparks for a good launch, grey smoke for a sputter.
  private exhaust(profile: LaunchProfile, shape: number, dt: number): void {
    this.emit += profile.trail * (0.25 + 0.75 * shape) * dt;
    const s = this.q;
    const x = this.homeX + this.lunge - 5 * s;
    const y = this.groundTop - (CREATURE_H - 3) * s - this.hop.y - this.lift + 8 * s;
    while (this.emit >= 1) {
      this.emit -= 1;
      const n = this.tick * 7 + this.fx.puffs.length;
      const smoke = profile.isSputter || hash(n, 61) < 0.25;
      this.fx.add({
        x: x - hash(n, 62) * 6 * s,
        y: y + (hash(n, 63) - 0.5) * 4 * s,
        vx: this.velocity * 0.35 - 60 - hash(n, 64) * 140,
        vy: (hash(n, 65) - 0.6) * 70,
        life: smoke ? 0.7 + hash(n, 66) * 0.5 : 0.25 + hash(n, 66) * 0.35,
        size: (smoke ? 2 : 1) * s,
        grow: smoke ? 26 : 0,
        color: smoke ? (profile.isSputter ? '#6c6c7a' : '#d8d2c4') : hash(n, 67) < 0.5 ? '#ffd166' : '#ff9f1c',
      });
    }
  }

  render(ctx: CanvasRenderingContext2D, o: RenderOptions): void {
    if (this.w <= 0) return;
    ctx.imageSmoothingEnabled = false;
    const p = this.from ? this.transitionProgress : 1;
    const part = (i: number) => (this.from ? layerProgress(p, i, PARTS) : 1);

    ctx.save();
    if (this.shake > 0.5) ctx.translate(Math.round(Math.sin(this.time * 95) * this.shake), Math.round(Math.cos(this.time * 71) * this.shake * 0.6));

    this.drawSky(ctx, part(0));
    this.drawAir(ctx, p);
    this.strips(ctx, part(1), (b) => b.backdrop, BACK_SPEED);
    for (let i = 0; i < 4; i++) {
      this.strips(ctx, part(2 + i), (b) => b.layers[i]!, SPEEDS[i]!);
      if (i === 3) this.drawFauna(ctx, part(5));
    }
    this.drawGround(ctx, part(6));
    this.drawMarkers(ctx);
    this.fx.draw(ctx, this.q);
    if (o.withTraveller) this.drawTraveller(ctx, o.thrust);
    this.drawFront(ctx, part(6));
    this.drawLines(ctx);
    this.drawRing(ctx);
    ctx.restore();

    if (this.flash > 0.02) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(this.flash * 0.75).toFixed(3)})`;
      ctx.fillRect(0, 0, this.w, this.h);
    }
  }

  /** Runs `draw` for the part of the screen to the right of a soft seam that sweeps from the right edge to the left. */
  private seamed(ctx: CanvasRenderingContext2D, progress: number, draw: () => void): void {
    if (progress <= 0) return;
    if (progress >= 1) {
      draw();
      return;
    }
    const feather = Math.round(this.w * FEATHER);
    const seam = Math.round((this.w + feather) * (1 - progress));
    const band = (x0: number, x1: number, alpha: number) => {
      const a = Math.max(0, x0);
      const b = Math.min(this.w, x1);
      if (b <= a) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(a, 0, b - a, this.h);
      ctx.clip();
      ctx.globalAlpha = alpha;
      draw();
      ctx.restore();
    };
    band(seam, this.w, 1);
    const step = feather / SLICES;
    for (let k = 0; k < SLICES; k++) band(Math.round(seam - feather + k * step), Math.round(seam - feather + (k + 1) * step), (k + 0.5) / SLICES);
  }

  private get top(): number {
    return this.h - this.hl * S; // the drawing is a little taller than the screen; keep the bottom aligned
  }

  private drawSky(ctx: CanvasRenderingContext2D, progress: number): void {
    const size = [0, this.top, this.wl * S, this.hl * S] as const;
    if (this.from && progress < 1) {
      ctx.drawImage(this.built(this.from).sky.canvas, ...size);
      ctx.globalAlpha = progress;
    }
    ctx.drawImage(this.built(this.look).sky.canvas, ...size);
    ctx.globalAlpha = 1;
  }

  // Clouds and birds. Their number follows the richness; one that is new in this biome fades in.
  private drawAir(ctx: CanvasRenderingContext2D, p: number): void {
    const {w, h} = this;
    const b = this.built(this.look);
    const was = this.from ? this.from.richness : this.look.richness;
    const clouds = 2 + Math.round(3 * this.look.richness);
    for (let k = 0; k < clouds; k++) {
      const sprite = b.clouds[k % b.clouds.length]!;
      const span = w + 260;
      const x = wrap(k * (w / clouds) + k * 61 - this.offset * 0.05 - this.time * 6, span) - 130;
      const y = Math.round(h * (0.07 + (k % 3) * 0.075));
      ctx.globalAlpha = k >= 2 + Math.round(3 * was) ? p : 1;
      ctx.drawImage(sprite.canvas, Math.round(x), y, sprite.canvas.width * S, sprite.canvas.height * S);
    }
    ctx.fillStyle = 'rgba(42, 42, 58, 0.7)';
    const birds = 1 + Math.round(3 * this.look.richness);
    const q = this.q;
    for (let i = 0; i < birds; i++) {
      const bx = Math.round(wrap(w * (0.15 + i * 0.27) - this.offset * (0.12 + i * 0.02) - this.time * (14 + i * 3), w + 80) - 40);
      const by = Math.round(h * (0.15 + i * 0.045) + Math.sin(this.time * 2 + i * 2) * 6);
      const up = Math.floor(this.time * 7 + i) % 2 === 0;
      ctx.globalAlpha = i >= 1 + Math.round(3 * was) ? p : 1;
      ctx.fillRect(bx, by + (up ? 0 : q), 2 * q, q);
      ctx.fillRect(bx + 2 * q, by + (up ? q : 0), 2 * q, q);
      ctx.fillRect(bx + 4 * q, by + (up ? 0 : q), 2 * q, q);
    }
    ctx.globalAlpha = 1;
  }

  // One scrolling strip (the far skyline or a hill layer): the old biome's, then the new one's through the seam.
  private strips(ctx: CanvasRenderingContext2D, progress: number, pick: (b: Built) => {canvas: CanvasImageSource}, speed: number): void {
    const stripW = PERIOD * S;
    const shift = wrap(this.offset * speed, stripW);
    const draw = (look: Look) => () => {
      const canvas = pick(this.built(look)).canvas;
      for (let x = -shift; x < this.w; x += stripW) ctx.drawImage(canvas, Math.round(x), this.top, stripW, this.hl * S);
    };
    if (this.from && progress < 1) draw(this.from)();
    this.seamed(ctx, progress, draw(this.look));
  }

  // The biome's animals wander along the nearest hills.
  private drawFauna(ctx: CanvasRenderingContext2D, progress: number): void {
    const one = (look: Look, alpha: number) => {
      if (alpha <= 0.02) return;
      const frames = this.built(look).fauna;
      const stripW = PERIOD * S;
      const shift = wrap(this.offset * SPEEDS[3]!, stripW);
      const count = 1 + Math.round(look.richness * 2);
      ctx.globalAlpha = alpha;
      for (let j = 0; j < count; j++) {
        const col = wrap(hash(j, 41) * PERIOD + this.time * (3 + j), PERIOD);
        const sprite = frames[wrap(Math.floor(this.time * 4 + j), frames.length)]!.canvas;
        const y = this.top + (ridgeY(look.biome, 3, col, this.hl, look.richness) + 1) * S - sprite.height * S;
        for (let x = col * S - shift - stripW; x < this.w; x += stripW) {
          if (x > -sprite.width * S) ctx.drawImage(sprite, Math.round(x), y, sprite.width * S, sprite.height * S);
        }
      }
      ctx.globalAlpha = 1;
    };
    if (this.from && progress < 1) one(this.from, 1 - progress);
    one(this.look, progress);
  }

  private drawGround(ctx: CanvasRenderingContext2D, progress: number): void {
    const gh = groundHeight(this.hl);
    const tileW = TILE * S;
    const shift = wrap(this.offset, tileW);
    const draw = (look: Look) => () => {
      const canvas = this.built(look).ground.canvas;
      for (let x = -shift; x < this.w; x += tileW) ctx.drawImage(canvas, Math.round(x), this.h - gh * S, tileW, gh * S);
    };
    if (this.from && progress < 1) draw(this.from)();
    this.seamed(ctx, progress, draw(this.look));
  }

  // Flags, kilometre posts and the finish arch standing beside the road.
  private drawMarkers(ctx: CanvasRenderingContext2D): void {
    if (this.placed.length === 0) return;
    ctx.globalAlpha = clamp01(this.markerAlpha);
    const q = this.q;
    const ground = this.groundTop + q;
    const ahead = this.homeX + (CREATURE_W + 5) * q;
    ctx.font = `${Math.max(8, Math.round(2.7 * q))}px "Press Start 2P", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const label = (text: string, x: number, y: number) => {
      ctx.fillStyle = INK;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) ctx.fillText(text, x + dx * q * 0.5, y + dy * q * 0.5);
      ctx.fillStyle = '#fffaf0';
      ctx.fillText(text, x, y);
    };
    for (const m of this.placed) {
      const x = Math.round(ahead + (m.at - this.offset));
      if (x < -200 || x > this.w + 200) continue;
      if (m.kind === 'flag') {
        const gold = m.label.length > 2;
        ctx.fillStyle = INK;
        ctx.fillRect(x, ground - 20 * q, q, 20 * q);
        ctx.fillStyle = gold ? '#ffd166' : '#c23d22';
        ctx.fillRect(x + q, ground - 20 * q, 8 * q, 2 * q);
        ctx.fillRect(x + q, ground - 18 * q, 6 * q, 2 * q);
        ctx.fillRect(x + q, ground - 16 * q, 4 * q, 2 * q);
        label(m.label, x + q, ground - 22 * q);
      } else if (m.kind === 'post') {
        ctx.fillStyle = '#4a3626';
        ctx.fillRect(x, ground - 12 * q, 2 * q, 12 * q);
        ctx.fillStyle = '#fffaf0';
        ctx.fillRect(x - 7 * q, ground - 17 * q, 16 * q, 6 * q);
        ctx.fillStyle = INK;
        ctx.fillRect(x - 7 * q, ground - 17 * q, 16 * q, q);
        ctx.fillRect(x - 7 * q, ground - 12 * q, 16 * q, q);
        ctx.fillText(m.label, x + q, ground - 12 * q); // written on the plank, in ink
      } else {
        ctx.fillStyle = INK;
        ctx.fillRect(x - 16 * q, ground - 30 * q, 3 * q, 30 * q);
        ctx.fillRect(x + 14 * q, ground - 30 * q, 3 * q, 30 * q);
        ctx.fillStyle = '#ffd166';
        ctx.fillRect(x - 18 * q, ground - 34 * q, 37 * q, 5 * q);
        ctx.fillStyle = '#c23d22';
        for (let i = 0; i < 6; i++) ctx.fillRect(x - 15 * q + i * 6 * q, ground - 29 * q, 3 * q, 3 * q);
        label(m.label, x, ground - 36 * q);
      }
    }
    ctx.globalAlpha = 1;
  }

  private drawTraveller(ctx: CanvasRenderingContext2D, idleThrust: number): void {
    const s = this.q;
    const L = this.current;
    const groundTop = this.groundTop;
    const x = Math.round(this.homeX + this.lunge);
    const y = Math.round(groundTop - (CREATURE_H - 3) * s - this.hop.y - this.lift + Math.round(this.crouch * 2) * s);
    let thrust = Math.max(idleThrust, this.from ? 0.35 : 0);
    if (L) {
      const t = L.released ? this.velocity / L.profile.speed : 0; // 0 to 1: how fast it is going now
      if (!L.released) thrust = Math.max(thrust, this.crouch * 0.45);
      else if (L.profile.isSputter) thrust = this.tick % 8 < 4 ? 0.3 : 0.12;
      else thrust = Math.max(0.3, (0.35 + 0.65 * L.profile.power) * Math.sqrt(t));
      // After-images streaming behind a dead-centre launch.
      if (L.profile.isBoom && t > 0.25) {
        for (let g = 3; g >= 1; g--) {
          ctx.globalAlpha = 0.1 + (3 - g) * 0.08;
          drawCreature(ctx, Math.round(x - g * 15 * s * t), y, thrust, this.tick, s, 0, {stepTick: 0, shadowY: groundTop + 2 * s});
        }
        ctx.globalAlpha = 1;
      }
    }
    // A hop without thrust still tucks the legs and lights a small flame.
    const shown = thrust > 0.2 ? thrust : this.hop.y > 0 || this.lift > 2 ? 0.21 : thrust;
    // The legs step with the distance covered; the flame and the blink follow the frame count.
    drawCreature(ctx, x, y, shown, this.tick, s, 0, {stepTick: Math.floor(this.offset / 2), shadowY: groundTop + 2 * s});
  }

  // In front of the traveller: grass blades (smeared when rushing), drifting particles and big close silhouettes.
  private drawFront(ctx: CanvasRenderingContext2D, progress: number): void {
    const {w, h} = this;
    const tileW = TILE * S;
    const shift = wrap(this.offset * BLADE_SPEED, tileW);
    const frame = this.velocity < 140 ? Math.floor(this.time * 1.6) % 2 : 0;
    const blades = (look: Look) => () => {
      const canvas = this.built(look).blades[frame]!.canvas;
      const bh = canvas.height * S;
      for (let x = -shift; x < w; x += tileW) ctx.drawImage(canvas, Math.round(x), h - bh, tileW, bh);
      if (this.velocity > 700) {
        const before = ctx.globalAlpha;
        ctx.globalAlpha = before * 0.35;
        const smear = Math.round(this.velocity * 0.012);
        for (let x = -shift + smear; x < w; x += tileW) ctx.drawImage(canvas, Math.round(x), h - bh, tileW, bh);
        ctx.globalAlpha = before;
      }
    };
    if (this.from && progress < 1) blades(this.from)();
    this.seamed(ctx, progress, blades(this.look));

    // Particles change sides at the middle of the seam; they are sparse, so no blend is needed.
    const cut = this.from && progress < 1 ? Math.round((w + w * FEATHER) * (1 - progress) - (w * FEATHER) / 2) : 0;
    const air = (look: Look, x0: number, x1: number) => {
      if (x1 <= x0) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, x1 - x0, h);
      ctx.clip();
      drawParticles(ctx, look.biome.particles, look.biome.accent, this.offset, this.tick, w, h, S, look.richness);
      ctx.restore();
    };
    if (this.from && progress < 1) air(this.from, 0, Math.min(w, cut));
    air(this.look, Math.max(0, cut), w);

    const fore = this.built(this.look).fore;
    const span = Math.max(w * 2.3, 2200);
    const count = this.look.richness < 0.2 ? 1 : 2;
    for (let n = 0; n < count; n++) {
      const sprite = fore[n % fore.length]!.canvas;
      const sw = sprite.width * S;
      const x = wrap(span * (0.62 + n * 0.47) - this.offset * FORE_SPEED, span) - sw;
      if (x < w) ctx.drawImage(sprite, Math.round(x), h - sprite.height * S + 3 * this.q, sw, sprite.height * S);
    }
  }

  // White lines racing past when the world is going fast: more, longer and brighter with speed, quicker near the ground.
  private drawLines(ctx: CanvasRenderingContext2D): void {
    const i = clamp01((this.velocity - 300) / 2200);
    if (i <= 0) return;
    const count = Math.round(8 + 62 * i);
    const len = 40 + 340 * i;
    ctx.fillStyle = '#ffffff';
    for (let n = 0; n < count; n++) {
      const fy = hash(n, 21);
      const y = this.h * (0.06 + fy * 0.8);
      const l = len * (0.4 + hash(n, 23) * 0.9);
      const x = wrap(hash(n, 22) * (this.w + l) - this.offset * (1.4 + fy * 2.2), this.w + l) - l;
      ctx.globalAlpha = (0.18 + 0.4 * i) * (0.5 + hash(n, 24) * 0.5);
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), i > 0.7 && n % 4 === 0 ? 2 * S : S);
    }
    ctx.globalAlpha = 1;
  }

  // The shock ring of a dead-centre launch: a blocky circle that widens from where the traveller took off.
  private drawRing(ctx: CanvasRenderingContext2D): void {
    if (this.ring < 0) return;
    const q = this.q;
    const r = 30 + this.ring * 1500;
    const cx = this.homeX + 8 * q - this.ring * 500;
    const cy = this.groundTop - 8 * q;
    ctx.globalAlpha = Math.max(0, 1 - this.ring / 0.55) * 0.8;
    ctx.fillStyle = '#ffffff';
    const steps = 56;
    for (let k = 0; k < steps; k++) {
      const a = (k / steps) * Math.PI * 2;
      ctx.fillRect(Math.round((cx + Math.cos(a) * r) / q) * q, Math.round((cy + Math.sin(a) * r * 0.75) / q) * q, 2 * q, 2 * q);
    }
    ctx.globalAlpha = 1;
  }
}
