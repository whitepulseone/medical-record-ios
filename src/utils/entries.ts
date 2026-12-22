import type { Entry } from '@/data/types';

/** True when every word of the search is somewhere in the record. `typeLabel` is its type in the app's language. */
export function matchesSearch(entry: Entry, query: string, typeLabel: string) {
  const { title, summary, clinic, author, fileName } = entry;
  const text = [title, summary, clinic?.name, author, fileName, typeLabel].join(' ').toLowerCase();
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word));
}

/** Splits records that are already in date order into months. */
export function groupByMonth(entries: Entry[]) {
  const months = new Map<string, Entry[]>();
  for (const entry of entries) {
    const month = entry.clinicalDate.slice(0, 7);
    months.set(month, [...(months.get(month) ?? []), entry]);
  }
  return [...months].map(([month, records]) => ({ month, records }));
}
