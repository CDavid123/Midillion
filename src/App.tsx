import {useEffect, useMemo, useReducer, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {midillionTheme} from './themes/midillion/midillion.js';
import {EndScreen} from './components/EndScreen';
import {HowToPlay} from './components/HowToPlay';
import {PromptScreen} from './components/PromptScreen';
import {SettingsDialog} from './components/SettingsDialog';
import {StatsDialog} from './components/StatsDialog';
import {TitleScreen} from './components/TitleScreen';
import type {DayStatus} from './components/TitleScreen';
import {BANK, promptsForDay} from './data/daily';
import {dayNumber} from './lib/day';
import {useEnterForMainButton} from './lib/keys';
import {reduce, startGame, totalDistance, totalScore} from './lib/game';
import {reducedMotion} from './lib/motion';
import {seededShuffle} from './lib/rng';
import {biomeIndexAt, routeForDay} from './lib/route';
import {gameFromSave, loadHistory, loadSave, recordDay, writeSave} from './lib/save';
import type {DayRecord} from './lib/save';
import {loadSettings, saveSettings} from './lib/settings';
import type {Settings} from './lib/settings';
import {unlock} from './lib/sound';
import {computeStats} from './lib/stats';

type Dialogs = 'help' | 'stats' | 'settings' | null;

const newSeed = () => 1 + Math.floor(Math.random() * 1e9);

// Endless mode: a random seven from the bank (never today's seven), replayable, nothing saved. `endless` is its seed.
export function App() {
  const [endless, setEndless] = useState<number | null>(null);
  return <Game key={endless ?? 'daily'} endless={endless} onEndless={() => setEndless(newSeed())} onDaily={() => setEndless(null)} />;
}

function Game({endless, onEndless, onDaily}: {endless: number | null; onEndless: () => void; onDaily: () => void}) {
  const isEndless = endless !== null;
  const [day] = useState(dayNumber);
  const prompts = useMemo(() => {
    const today = promptsForDay(day);
    if (endless === null) return today;
    const taken = new Set(today.map((p) => p.id));
    return seededShuffle(BANK.filter((p) => !taken.has(p.id)), endless).slice(0, today.length);
  }, [day, endless]);
  const route = useMemo(() => routeForDay(endless ?? day), [day, endless]);

  const [state, dispatch] = useReducer(reduce, undefined, () => {
    const saved = isEndless ? null : loadSave(day, prompts.length);
    return saved ? gameFromSave(prompts, saved) : startGame(prompts);
  });
  const [history, setHistory] = useState<DayRecord[]>(loadHistory);
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [playing, setPlaying] = useState(isEndless);
  const [dialog, setDialog] = useState<Dialogs>(null);
  useEnterForMainButton();

  // Save after every change; record the day once when it is finished.
  useEffect(() => {
    if (isEndless) return;
    writeSave(day, state);
    if (state.finished) setHistory(recordDay({day, distance: totalDistance(state), score: totalScore(state)}));
  }, [state, day, isEndless]);

  const deviceWantsLess = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isStill = reducedMotion(settings.motion, deviceWantsLess);
  useEffect(() => {
    document.documentElement.dataset.motion = settings.motion;
  }, [settings.motion]);

  const changeSettings = (next: Settings) => {
    setSettings(next);
    saveSettings(next);
  };

  const status: DayStatus = state.finished ? 'done' : state.results.some((r) => r !== null) ? 'partial' : 'new';
  const biome = route[biomeIndexAt(route, totalDistance(state))]!;

  return (
    <Theme theme={midillionTheme} mode="light">
      {isEndless && <div className="mid-modebar">ENDLESS · NOT SAVED</div>}
      {!playing ? (
        <TitleScreen
          biome={route[0]!}
          isStill={isStill}
          day={day}
          streak={computeStats(history, day).streak}
          status={status}
          current={state.current}
          total={prompts.length}
          onPlay={() => {
            unlock();
            setPlaying(true);
          }}
          onEndless={() => {
            unlock();
            onEndless();
          }}
          onHowTo={() => setDialog('help')}
          onStats={() => setDialog('stats')}
          onSettings={() => setDialog('settings')}
        />
      ) : state.finished ? (
        <EndScreen state={state} route={route} isStill={isStill} day={day} onAgain={isEndless ? onEndless : undefined} onDaily={onDaily} />
      ) : (
        <PromptScreen
          state={state}
          dispatch={dispatch}
          biome={biome}
          isStill={isStill}
          isMuted={!settings.sound}
          hasTimer={settings.timer}
          onToggleMute={() => changeSettings({...settings, sound: !settings.sound})}
          onQuit={isEndless ? onDaily : () => setPlaying(false)}
        />
      )}
      <HowToPlay isOpen={dialog === 'help'} onOpenChange={(o) => setDialog(o ? 'help' : null)} />
      <StatsDialog isOpen={dialog === 'stats'} onOpenChange={(o) => setDialog(o ? 'stats' : null)} history={history} today={day} />
      <SettingsDialog isOpen={dialog === 'settings'} onOpenChange={(o) => setDialog(o ? 'settings' : null)} settings={settings} onChange={changeSettings} />
    </Theme>
  );
}
