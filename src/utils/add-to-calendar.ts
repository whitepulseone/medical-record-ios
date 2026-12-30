import {
  createEventInCalendarAsync,
  isAvailableAsync,
  requestCalendarPermissionsAsync,
} from 'expo-calendar/legacy';
import { Platform } from 'react-native';

import type { HealthSummary } from '@/data/types';

type FollowUp = NonNullable<HealthSummary['followUp']>;

/** How long a booked visit is put in the calendar for, when the clinic gave no end time. */
const VISIT_MS = 30 * 60 * 1000;

/** The phone has a calendar to add to. Not in the browser. */
export const canAddToCalendar = Platform.OS !== 'web';

/**
 * Opens the phone's own "new event" form, filled in with the visit, so the patient checks it and saves it.
 * Resolves to false when the phone won't let the app add events, so the screen can explain the Settings switch.
 */
export async function addFollowUpToCalendar(followUp: FollowUp, title: string) {
  if (!(await isAvailableAsync())) return false;
  // A booked visit has a time. A review date from the last visit is a whole day.
  const start = followUp.at ? new Date(followUp.at) : new Date(`${followUp.date}T00:00:00`);
  const event = {
    title,
    startDate: start,
    endDate: followUp.at ? new Date(start.getTime() + VISIT_MS) : start,
    allDay: !followUp.at,
    location: followUp.clinicName ?? undefined,
    notes: [followUp.doctor, followUp.reason].filter(Boolean).join('\n') || undefined,
  };
  try {
    await createEventInCalendarAsync(event);
    return true;
  } catch {
    // Some phones need permission even for their own form. Ask once, then try again.
    const { granted } = await requestCalendarPermissionsAsync();
    if (!granted) return false;
    await createEventInCalendarAsync(event);
    return true;
  }
}
