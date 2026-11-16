// The player's settings, saved in localStorage. Reads are defensive: bad data gives the defaults.

export type Motion = 'device' | 'less' | 'full';
export type Settings = {sound: boolean; motion: Motion; timer: boolean};
export type Store = Pick<Storage, 'getItem' | 'setItem'>;

export const SETTINGS_KEY = 'midillion-settings-v1';
const OLD_MUTE_KEY = 'midillion-muted'; // from CP2: '1' meant muted
export const DEFAULTS: Settings = {sound: true, motion: 'device', timer: true};

const defaultStore = (): Store | null => (typeof localStorage !== 'undefined' ? localStorage : null);

export function loadSettings(store: Store | null = defaultStore()): Settings {
  try {
    const raw = store?.getItem(SETTINGS_KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Settings> | null;
      return {
        sound: typeof v?.sound === 'boolean' ? v.sound : DEFAULTS.sound,
        motion: v?.motion === 'less' || v?.motion === 'full' || v?.motion === 'device' ? v.motion : DEFAULTS.motion,
        timer: typeof v?.timer === 'boolean' ? v.timer : DEFAULTS.timer,
      };
    }
    if (store?.getItem(OLD_MUTE_KEY) === '1') return {...DEFAULTS, sound: false};
  } catch {
    // Fall through to the defaults.
  }
  return {...DEFAULTS};
}

export function saveSettings(settings: Settings, store: Store | null = defaultStore()): void {
  try {
    store?.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Storage can be blocked; the choice then lasts only for this page.
  }
}
