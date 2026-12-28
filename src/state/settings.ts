import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { formatDate, formatTime, isLang, translate, type Lang, type TextKey } from '@/i18n';

interface Settings {
  lang: Lang;
  setLang: (lang: Lang) => void;
}

function deviceLang(): Lang {
  const code = getLocales()[0]?.languageCode;
  return isLang(code) ? code : 'en';
}

// AsyncStorage is not encrypted: keep preferences here, never tokens or patient data.
export const useSettings = create<Settings>()(
  persist((set) => ({ lang: deviceLang(), setLang: (lang) => set({ lang }) }), {
    name: 'settings',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

/** Text and dates in the chosen language. */
export function useT() {
  const lang = useSettings((s) => s.lang);
  return {
    lang,
    t: (key: TextKey, vars?: Record<string, string | number>) => translate(lang, key, vars),
    date: (iso: string, options?: Intl.DateTimeFormatOptions) => formatDate(lang, iso, options),
    time: (iso: string) => formatTime(lang, iso),
  };
}
