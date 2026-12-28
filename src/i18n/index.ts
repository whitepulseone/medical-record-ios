import en from './en.json';
import si from './si.json';
import ta from './ta.json';

export type Lang = 'en' | 'si' | 'ta';
export type TextKey = keyof typeof en;

export const LANGS: { code: Lang; label: string; english: string; short: string }[] = [
  { code: 'en', label: 'English', english: 'English', short: 'EN' },
  { code: 'si', label: 'සිංහල', english: 'Sinhala', short: 'සිං' },
  { code: 'ta', label: 'தமிழ்', english: 'Tamil', short: 'த' },
];

// Typed as full records, so a key missing from Sinhala or Tamil is a type error.
const dictionaries: Record<Lang, Record<TextKey, string>> = { en, si, ta };
const locales: Record<Lang, string> = { en: 'en-GB', si: 'si-LK', ta: 'ta-LK' };

export function isLang(value: string | null | undefined): value is Lang {
  return value === 'en' || value === 'si' || value === 'ta';
}

export function translate(lang: Lang, key: TextKey, vars: Record<string, string | number> = {}) {
  return Object.entries(vars).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    dictionaries[lang][key],
  );
}

/** A time of day, such as "09:30", in the app's language. */
export function formatTime(lang: Lang, iso: string) {
  return new Date(iso).toLocaleTimeString(locales[lang], { hour: '2-digit', minute: '2-digit' });
}

export function formatDate(lang: Lang, iso: string, options?: Intl.DateTimeFormatOptions) {
  // A plain date such as a birthday is the same day everywhere. Without this, it shows a day early in the Americas.
  const timeZone = iso.includes('T') ? undefined : 'UTC';
  return (
    new Date(iso)
      .toLocaleDateString(locales[lang], { timeZone, ...(options ?? { day: 'numeric', month: 'short', year: 'numeric' }) })
      // Non-breaking spaces, so a date never splits across two lines.
      .replaceAll(' ', '\u00a0')
  );
}
