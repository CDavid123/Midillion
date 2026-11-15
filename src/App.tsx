import {useReducer, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {midillionTheme} from './themes/midillion/midillion.js';
import {EndScreen} from './components/EndScreen';
import {PromptScreen} from './components/PromptScreen';
import {TitleScreen} from './components/TitleScreen';
import {PROMPTS} from './data/prompts';
import {reduce, startGame} from './lib/game';
import {routeForDay} from './lib/route';
import {isMuted, setMuted, unlock} from './lib/sound';

// CP2 plays a fixed day with the first seven prompts; CP3 makes the day and the prompts follow the date.
const DAY = 1;
const PROMPTS_PER_DAY = 7;

const prefersStill = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function App() {
  const [playing, setPlaying] = useState(false);
  const [state, dispatch] = useReducer(reduce, undefined, () => startGame(PROMPTS.slice(0, PROMPTS_PER_DAY)));
  const [muted, setMutedState] = useState(isMuted());
  const route = routeForDay(DAY);
  const isStill = prefersStill();
  const biome = route[Math.min(state.current, route.length - 1)]!;

  const toggleMute = () => {
    setMuted(!muted);
    setMutedState(!muted);
  };

  return (
    <Theme theme={midillionTheme} mode="light">
      {!playing ? (
        <TitleScreen
          biome={route[0]!}
          isStill={isStill}
          isMuted={muted}
          onToggleMute={toggleMute}
          onPlay={() => {
            unlock();
            setPlaying(true);
          }}
        />
      ) : state.finished ? (
        <EndScreen state={state} route={route} isStill={isStill} onAgain={() => window.location.reload()} />
      ) : (
        <PromptScreen
          state={state}
          dispatch={dispatch}
          biome={biome}
          isStill={isStill}
          isMuted={muted}
          onToggleMute={toggleMute}
          onQuit={() => window.location.reload()}
        />
      )}
    </Theme>
  );
}
