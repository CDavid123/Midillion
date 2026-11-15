// Short-lived puffs left in the world by the traveller: sparks and smoke from the thruster, dust kicked up at take-off
// and landing. They belong to the world, so they are left behind as it scrolls.

export type Puff = {x: number; y: number; vx: number; vy: number; age: number; life: number; size: number; grow: number; color: string};

const MAX = 180;

export class Fx {
  puffs: Puff[] = [];

  add(p: Omit<Puff, 'age'>): void {
    if (this.puffs.length >= MAX) this.puffs.shift();
    this.puffs.push({...p, age: 0});
  }

  /** `scroll` is how far the world moved this step, in screen pixels. */
  step(dt: number, scroll: number): void {
    for (const p of this.puffs) {
      p.age += dt;
      p.x += p.vx * dt - scroll;
      p.y += p.vy * dt;
      p.size += p.grow * dt;
    }
    this.puffs = this.puffs.filter((p) => p.age < p.life && p.x > -80);
  }

  draw(ctx: CanvasRenderingContext2D, q: number): void {
    for (const p of this.puffs) {
      ctx.globalAlpha = Math.max(0, 1 - p.age / p.life) * 0.9;
      ctx.fillStyle = p.color;
      const size = Math.max(q, Math.round(p.size / q) * q); // whole art pixels, so puffs stay blocky
      ctx.fillRect(Math.round(p.x - size / 2), Math.round(p.y - size / 2), size, size);
    }
    ctx.globalAlpha = 1;
  }
}
