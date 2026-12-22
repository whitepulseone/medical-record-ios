import type { useT } from '@/state/settings';

import { toDay } from './dates';

const MINUTE_MS = 60 * 1000;

/** "5 min ago", "2 h ago", "Yesterday", then the date. */
export function timeAgo(iso: string, now: number, { t, date }: Pick<ReturnType<typeof useT>, 't' | 'date'>) {
  const then = new Date(iso);
  const minutes = Math.floor((now - then.getTime()) / MINUTE_MS);
  if (minutes < 1) return t('time.now');
  if (minutes < 60) return t('time.minutes', { n: minutes });

  const today = new Date(now);
  if (toDay(then) === toDay(today)) return t('time.hours', { n: Math.floor(minutes / 60) });
  today.setDate(today.getDate() - 1);
  if (toDay(then) === toDay(today)) return t('time.yesterday');
  return date(iso);
}
