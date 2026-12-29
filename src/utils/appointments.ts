import type { Appointment } from '@/data/types';

/**
 * Requested, or booked for a time still ahead. A clinic doesn't always mark a past visit as done,
 * so a booking whose time has passed is not upcoming, and must not be cancelled.
 */
export function isUpcoming({ status, start }: Appointment, now: Date) {
  if (status === 'requested') return true;
  return status === 'booked' && (!start || new Date(start) > now);
}
