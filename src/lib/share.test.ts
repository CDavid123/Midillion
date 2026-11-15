import {describe, expect, it} from 'vitest';
import {shareResult, shareText} from './share';

const blob = () => Promise.resolve(new Blob(['png'], {type: 'image/png'}));

describe('shareText', () => {
  it('has the day, the distance and one icon per prompt, no answers', () => {
    const t = shareText(12, 3470, ['target', 'nearly', 'crowd', 'question', 'compass', 'zzz', 'star']);
    expect(t).toBe('Midillion #12 · 3,470 m\n🎯 🏹 👥 ❓ 🧭 💤 ⭐');
  });
});

describe('shareResult', () => {
  it('uses the share sheet when it can, and treats a cancelled sheet as cancelled', async () => {
    let shared = false;
    expect(await shareResult('t', blob, 'x.png', {nav: {canShare: () => true, share: async () => void (shared = true)}})).toBe('shared');
    expect(shared).toBe(true);
    const abort = async () => {
      throw Object.assign(new Error('x'), {name: 'AbortError'});
    };
    expect(await shareResult('t', blob, 'x.png', {nav: {canShare: () => true, share: abort}})).toBe('cancelled');
  });
  it('falls back to saving the picture, then to copying the text', async () => {
    let saved = '';
    expect(await shareResult('t', blob, 'x.png', {nav: {}, download: (_b, n) => void (saved = n)})).toBe('image-saved');
    expect(saved).toBe('x.png');
    let copied = '';
    const out = await shareResult('hello', () => Promise.reject(new Error('no canvas')), 'x.png', {nav: {clipboard: {writeText: async (t) => void (copied = t)}}});
    expect(out).toBe('text-copied');
    expect(copied).toBe('hello');
  });
  it('resolves failed, never throws, when everything is missing or blocked', async () => {
    const blocked = async () => {
      throw new Error('blocked');
    };
    const out = await shareResult('t', blob, 'x.png', {
      nav: {clipboard: {write: blocked, writeText: blocked}},
      ClipboardItemCtor: class {
        constructor(public items: Record<string, Blob>) {}
      },
    });
    expect(out).toBe('failed');
  });
});
