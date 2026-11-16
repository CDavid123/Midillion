// Keyboard play: Enter presses the main button on screen when the keyboard focus is not already on a control.

import {useEffect} from 'react';

const MAIN_BUTTON = '.mid-world .mid-card [data-variant="primary"], .mid-world .mid-bar [data-variant="primary"]';

export function useEnterForMainButton(): void {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || e.repeat || e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, select, [role="dialog"], [contenteditable]')) return;
      if (document.querySelector('[role="dialog"]')) return;
      const button = document.querySelector<HTMLButtonElement>(MAIN_BUTTON);
      if (!button || button.disabled) return;
      e.preventDefault();
      button.click();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
}
