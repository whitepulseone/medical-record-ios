import { router } from 'expo-router';
import { create } from 'zustand';

import type { EntryType } from '@/data/types';

export type RecordFilter = 'all' | EntryType | 'upload';

interface TimelineFilter {
  query: string;
  filter: RecordFilter;
}

const initial: TimelineFilter = { query: '', filter: 'all' };

/** What the patient is searching for on Timeline. Kept in memory only. */
export const useTimelineFilter = create<TimelineFilter>()(() => initial);

export function clearTimelineFilter() {
  useTimelineFilter.setState(initial);
}

/** Opens Timeline showing one kind of record. */
export function openTimeline(filter: RecordFilter) {
  useTimelineFilter.setState({ ...initial, filter });
  router.dismissTo('/timeline');
}

/** Opens Timeline with nothing filtered out, so a record that was just added is always there. */
export function openWholeTimeline() {
  clearTimelineFilter();
  // Closes a record that was left open there.
  router.dismissTo('/timeline');
}
