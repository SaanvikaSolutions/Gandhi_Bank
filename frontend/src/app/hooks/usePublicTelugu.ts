import { useSyncExternalStore } from 'react';

export const publicLanguageChanged = 'public-language-changed';

function subscribe(notify: () => void) {
  window.addEventListener(publicLanguageChanged, notify);
  window.addEventListener('storage', notify);
  return () => {
    window.removeEventListener(publicLanguageChanged, notify);
    window.removeEventListener('storage', notify);
  };
}

function savedTelugu() {
  return window.localStorage.getItem('google_translate_lang') === 'te';
}

export function usePublicTelugu() {
  return useSyncExternalStore(subscribe, savedTelugu, () => false);
}
