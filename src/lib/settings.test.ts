import {describe, expect, it} from 'vitest';
import {reducedMotion} from './motion';
import {DEFAULTS, loadSettings, saveSettings, SETTINGS_KEY} from './settings';
import {isMuted, setMuted} from './sound';

function fakeStore(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v)};
}

describe('settings', () => {
  it('has defaults, round trips, and repairs bad data', () => {
    expect(loadSettings(fakeStore())).toEqual(DEFAULTS);
    const s = fakeStore();
    saveSettings({sound: false, motion: 'less', timer: false}, s);
    expect(loadSettings(s)).toEqual({sound: false, motion: 'less', timer: false});
    expect(loadSettings(fakeStore({[SETTINGS_KEY]: '{"sound":false,"motion":"less"}'})).timer).toBe(true);
    expect(loadSettings(fakeStore({[SETTINGS_KEY]: '{bad'}))).toEqual(DEFAULTS);
    expect(loadSettings(fakeStore({[SETTINGS_KEY]: '{"sound":"yes","motion":"wild"}'}))).toEqual(DEFAULTS);
  });
  it('migrates the CP2 mute switch once', () => {
    expect(loadSettings(fakeStore({'midillion-muted': '1'})).sound).toBe(false);
  });
  it('mutes through the settings', () => {
    const s = fakeStore();
    expect(isMuted(s)).toBe(false);
    setMuted(true, s);
    expect(isMuted(s)).toBe(true);
    expect(loadSettings(s).sound).toBe(false);
  });
});

describe('reducedMotion', () => {
  it('lets the setting override the device both ways', () => {
    expect(reducedMotion('less', false)).toBe(true);
    expect(reducedMotion('full', true)).toBe(false);
    expect(reducedMotion('device', true)).toBe(true);
    expect(reducedMotion('device', false)).toBe(false);
  });
});
