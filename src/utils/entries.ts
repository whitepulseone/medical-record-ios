import type { Entry } from '@/data/types';
import type { TextKey } from '@/i18n';

type Translate = (key: TextKey) => string;

/** A file's kind in the app's language, or the title the clinic wrote. */
export function entryTitle(entry: Entry, t: Translate) {
  return entry.documentKind ? t(`doc.${entry.documentKind}`) : entry.title;
}

/** True when every word of the search is somewhere in the record, in the app's language. */
export function matchesSearch(entry: Entry, query: string, t: Translate) {
  const { summary, clinic, author, fileName } = entry;
  const text = [entryTitle(entry, t), summary, clinic?.name, author, fileName, t(`type.${entry.type}`)]
    .join(' ')
    .toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** Splits records that are already in date order into months. The month is empty for records without a date. */
export function groupByMonth(entries: Entry[]) {
  const months = new Map<string, Entry[]>();
  for (const entry of entries) {
    const month = entry.clinicalDate?.slice(0, 7) ?? '';
    months.set(month, [...(months.get(month) ?? []), entry]);
  }
  return [...months].map(([month, records]) => ({ month, records }));
}
