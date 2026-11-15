import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {BIOMES} from '../data/biomes';
import {Scene} from './Scene';

describe('Scene', () => {
  it('is a canvas hidden from screen readers with no text', () => {
    const html = renderToStaticMarkup(<Scene biome={BIOMES[0]!} richness={0.5} isStill={false} />);
    expect(html).toContain('<canvas');
    expect(html).toContain('aria-hidden="true"');
    expect(html.replace(/<[^>]+>/g, '')).toBe('');
  });
});
