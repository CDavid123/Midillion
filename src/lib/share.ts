// Sharing a trip: a text version, and the steps to share the picture with fallbacks that never throw.

import type {IconName} from './verdict';

const EMOJI: Record<IconName, string> = {star: '⭐', target: '🎯', nearly: '🏹', crowd: '👥', question: '❓', compass: '🧭', zzz: '💤'};

export function shareText(day: number, distance: number, icons: readonly IconName[], beat: number | null = null): string {
  const rank = beat === null ? '' : ` · beat ${beat}% of players`;
  return `Midillion #${day} · ${distance.toLocaleString('en-US')} m${rank}\n${icons.map((i) => EMOJI[i]).join(' ')}`;
}

export type ShareOutcome = 'shared' | 'image-copied' | 'image-saved' | 'text-copied' | 'cancelled' | 'failed';

export type ShareEnv = {
  nav?: {
    share?: (data: {files?: File[]; text?: string}) => Promise<void>;
    canShare?: (data: {files?: File[]}) => boolean;
    clipboard?: {write?: (items: unknown[]) => Promise<void>; writeText?: (t: string) => Promise<void>};
  };
  ClipboardItemCtor?: new (items: Record<string, Blob>) => unknown;
  download?: (blob: Blob, filename: string) => void;
};

export const MESSAGES: Record<ShareOutcome, string> = {
  shared: 'Shared.',
  'image-copied': 'Picture copied. Paste it anywhere.',
  'image-saved': 'Picture saved.',
  'text-copied': 'Text copied.',
  cancelled: '',
  failed: 'Could not share on this device.',
};

// Tries the phone share sheet with the picture, then copying the picture, then saving it, then copying the text.
// Each step can fail on its own; the function always resolves.
export async function shareResult(text: string, makeBlob: () => Promise<Blob>, filename: string, env: ShareEnv): Promise<ShareOutcome> {
  let blob: Blob | null = null;
  try {
    blob = await makeBlob();
  } catch {
    blob = null;
  }

  if (blob) {
    try {
      const file = new File([blob], filename, {type: 'image/png'});
      if (env.nav?.share && env.nav.canShare?.({files: [file]})) {
        await env.nav.share({files: [file], text});
        return 'shared';
      }
    } catch (e) {
      if ((e as {name?: string})?.name === 'AbortError') return 'cancelled';
    }
    try {
      if (env.nav?.clipboard?.write && env.ClipboardItemCtor) {
        await env.nav.clipboard.write([new env.ClipboardItemCtor({'image/png': blob})]);
        return 'image-copied';
      }
    } catch {
      // Clipboard blocked: try saving instead.
    }
    try {
      if (env.download) {
        env.download(blob, filename);
        return 'image-saved';
      }
    } catch {
      // Download failed: try the text.
    }
  }

  try {
    if (env.nav?.clipboard?.writeText) {
      await env.nav.clipboard.writeText(text);
      return 'text-copied';
    }
  } catch {
    // Nothing left to try.
  }
  return 'failed';
}

// The real browser environment, kept apart so tests can pass a fake one.
export function browserShareEnv(): ShareEnv {
  return {
    nav: typeof navigator !== 'undefined' ? (navigator as unknown as ShareEnv['nav']) : undefined,
    ClipboardItemCtor: typeof ClipboardItem !== 'undefined' ? (ClipboardItem as unknown as ShareEnv['ClipboardItemCtor']) : undefined,
    download: (blob, filename) => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    },
  };
}
