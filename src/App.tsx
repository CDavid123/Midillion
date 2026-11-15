import {useReducer, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Theme} from '@astryxdesign/core/theme';
import {midillionTheme} from './themes/midillion/midillion.js';
import {EndScreen} from './components/EndScreen';
import {PromptScreen} from './components/PromptScreen';
import {TitleScreen} from './components/TitleScreen';
import {PROMPTS} from './data/prompts';
import {reduce, startGame} from './lib/game';
import {routeForDay} from './lib/route';
import {isMuted, setMuted, unlock} from './lib/sound';

// CP2 plays a fixed day with the first five prompts; CP3 makes the day and the prompts follow the date.
const DAY = 1;

const prefersStill = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

export function App() {
  const [playing, setPlaying] = useState(false);
  const [state, dispatch] = useReducer(reduce, undefined, () => startGame(PROMPTS.slice(0, 5)));
  const [muted, setMutedState] = useState(isMuted());
  const route = routeForDay(DAY);
  const isStill = prefersStill();
  const biome = route[Math.min(state.current, route.length - 1)]!;

  return (
    <Theme theme={midillionTheme} mode="light">
      <div className="mid-corner">
        <Button
          variant="ghost"
          size="sm"
          label={muted ? 'Sound off' : 'Sound on'}
          onClick={() => {
            setMuted(!muted);
            setMutedState(!muted);
          }}
        />
      </div>
      {!playing ? (
        <TitleScreen
          biome={route[0]!}
          isStill={isStill}
          onPlay={() => {
            unlock();
            setPlaying(true);
          }}
        />
      ) : state.finished ? (
        <EndScreen state={state} route={route} isStill={isStill} onAgain={() => window.location.reload()} />
      ) : (
        <PromptScreen key={state.current} state={state} dispatch={dispatch} biome={biome} isStill={isStill} />
      )}
    </Theme>
  );
}
