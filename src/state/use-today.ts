import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toDay } from '@/utils/dates';

/**
 * Today's date in the phone's time zone, kept current. It moves on at midnight and when the app comes back
 * from the background, even if nothing else on screen changed.
 */
export function useToday() {
  const [today, setToday] = useState(() => toDay(new Date()));
  useEffect(() => {
    const check = () => setToday(toDay(new Date()));
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') check();
    });
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const timer = setTimeout(check, nextMidnight.getTime() - now.getTime());
    return () => {
      subscription.remove();
      clearTimeout(timer);
    };
    // Set again after each change, so the next midnight is waited for too.
  }, [today]);
  return today;
}
