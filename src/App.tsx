import {useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {midillionTheme} from './themes/midillion/midillion.js';
import {PromptScreen} from './components/PromptScreen';
import {TitleScreen} from './components/TitleScreen';
import {routeForDay} from './lib/route';

// CP1 shows a fixed day and one sample prompt; CP3 makes the day follow the date.
const DAY = 1;
const SAMPLE_PROMPT = 'Name a famous scientist.';

const prefersStill = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function App() {
  const [playing, setPlaying] = useState(false);
  const route = routeForDay(DAY);
  // ?biome=2 picks which biome of the day's route to show (screenshots only).
  const slot = Number(new URLSearchParams(window.location.search).get('biome')) || 0;
  const biome = route[slot % route.length]!;
  const isStill = prefersStill();

  return (
    <Theme theme={midillionTheme} mode="light">
      {playing ? (
        <PromptScreen biome={biome} isStill={isStill} prompt={SAMPLE_PROMPT} index={1} total={route.length} />
      ) : (
        <TitleScreen biome={biome} isStill={isStill} onPlay={() => setPlaying(true)} />
      )}
    </Theme>
  );
}
