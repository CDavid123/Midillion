import {useEffect, useMemo, useReducer, useState} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {midillionTheme} from './themes/midillion/midillion.js';
import {AccountDialog} from './components/AccountDialog';
import {EndScreen} from './components/EndScreen';
import {HowToPlay} from './components/HowToPlay';
import {PromptScreen} from './components/PromptScreen';
import {SettingsDialog} from './components/SettingsDialog';
import {StatsDialog} from './components/StatsDialog';
import {TitleScreen} from './components/TitleScreen';
import {UnlimitedDialog} from './components/UnlimitedDialog';
import type {DayStatus} from './components/TitleScreen';
import {BANK, endlessPool, promptsForDay, PROMPTS_PER_DAY} from './data/daily';
import {defaultStore, dropAnonymous, googleUrl, hasUnlimited, takeReturn} from './lib/auth';
import {dayNumber} from './lib/day';
import {useEnterForMainButton} from './lib/keys';
import {reduce, startGame, totalDistance, totalScore} from './lib/game';
import {reducedMotion} from './lib/motion';
import {accountsOn, freeRoundLeft, mayPlayEndless, paymentsOn, spendFreeRound} from './lib/plan';
import {seededShuffle} from './lib/rng';
import {biomeIndexAt, routeForDay} from './lib/route';
import {gameFromSave, loadHistory, loadSave, recordDay, writeSave} from './lib/save';
import type {DayRecord} from './lib/save';
import {loadSettings, saveSettings} from './lib/settings';
import type {Settings} from './lib/settings';
import {unlock} from './lib/sound';
import {computeStats} from './lib/stats';

type Dialogs = 'help' | 'stats' | 'settings' | 'account' | 'unlimited' | null;

const newSeed = () => 1 + Math.floor(Math.random() * 1e9);

// Endless mode: a random seven from past days (never today's, never the coming days; see endlessPool), replayable, nothing saved. `endless` is its seed.
// With payments on, free players get one Endless round per local day (`plan.ts`); Unlimited players get endless rounds.
export function App() {
  const [endless, setEndless] = useState<number | null>(null);
  const [unlimited, setUnlimited] = useState(false);
  const [account, setAccount] = useState(0); // bumped after sign-in, sign-out or delete, to re-read the account
  const [welcome, setWelcome] = useState(false);

  // Back from Google or from Polar: take the tokens out of the address, then check for Unlimited.
  useEffect(() => {
    const back = takeReturn(location.hash);
    const bought = new URLSearchParams(location.search).has('bought');
    if (back || bought) history.replaceState(null, '', location.pathname);
    if (back === 'exists') void dropAnonymous().then(() => googleUrl(`${location.origin}/`, true)).then((u) => u && location.assign(u));
    if (back === 'signed-in' || bought) setWelcome(true);
  }, []);
  useEffect(() => {
    if (accountsOn()) void hasUnlimited().then(setUnlimited);
  }, [account]);

  const tryEndless = (): boolean => {
    const day = dayNumber();
    const payments = paymentsOn();
    if (!mayPlayEndless({payments, unlimited, freeLeft: freeRoundLeft(day, defaultStore())})) return false;
    if (payments && !unlimited) spendFreeRound(day, defaultStore());
    setEndless(newSeed());
    return true;
  };
  return (
    <Game
      key={endless ?? 'daily'}
      endless={endless}
      onEndless={tryEndless}
      onDaily={() => setEndless(null)}
      unlimited={unlimited}
      openAccount={welcome}
      onAccountChanged={() => {
        setWelcome(false);
        setAccount((n) => n + 1);
      }}
    />
  );
}

type GameProps = {
  endless: number | null;
  onEndless: () => boolean;
  onDaily: () => void;
  unlimited: boolean;
  openAccount: boolean;
  onAccountChanged: () => void;
};

function Game({endless, onEndless, onDaily, unlimited, openAccount, onAccountChanged}: GameProps) {
  const isEndless = endless !== null;
  const [day] = useState(dayNumber);
  const prompts = useMemo(() => {
    if (endless === null) return promptsForDay(day);
    return seededShuffle(endlessPool(BANK, day), endless).slice(0, PROMPTS_PER_DAY);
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
  useEffect(() => {
    if (openAccount) setDialog('account');
  }, [openAccount]);
  const startEndless = () => {
    if (!onEndless()) setDialog('unlimited');
  };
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
            startEndless();
          }}
          onAccount={accountsOn() ? () => setDialog('account') : undefined}
          onHowTo={() => setDialog('help')}
          onStats={() => setDialog('stats')}
          onSettings={() => setDialog('settings')}
        />
      ) : state.finished ? (
        <EndScreen state={state} route={route} isStill={isStill} day={day} onAgain={isEndless ? startEndless : undefined} onDaily={onDaily} />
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
      <AccountDialog
        isOpen={dialog === 'account'}
        onOpenChange={(o) => {
          setDialog(o ? 'account' : null);
          if (!o) onAccountChanged();
        }}
        unlimited={unlimited}
        onChanged={onAccountChanged}
      />
      <UnlimitedDialog isOpen={dialog === 'unlimited'} onOpenChange={(o) => setDialog(o ? 'unlimited' : null)} />
      <SettingsDialog isOpen={dialog === 'settings'} onOpenChange={(o) => setDialog(o ? 'settings' : null)} settings={settings} onChange={changeSettings} />
    </Theme>
  );
}
