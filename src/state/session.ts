import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { ApiError } from '@/data/errors';
import { queryClient } from '@/data/query-client';

import { clearTimelineFilter } from './timeline-filter';
import { resetUpload, useUpload } from './upload';

interface Session {
  signedIn: boolean;
  /** The server ended the session, so the person must sign in again. */
  expired: boolean;
}

/**
 * Stand-in until the real sign-in is connected: it only remembers that someone is signed in.
 * AsyncStorage is not encrypted, so the real tokens must go in the phone's secure storage instead.
 */
export const useSession = create<Session>()(
  persist((): Session => ({ signedIn: false, expired: false }), {
    name: 'session',
    storage: createJSONStorage(() => AsyncStorage),
  }),
);

/** `src/app/_layout.tsx` then swaps Welcome for the app, and back again on sign-out. */
export function signIn() {
  useSession.setState({ signedIn: true, expired: false });
}

export function signOut() {
  leave({ signedIn: false, expired: false });
}

/** Shows "Please sign in again" instead of Welcome. */
export function expireSession() {
  if (useSession.getState().signedIn) leave({ signedIn: false, expired: true });
}

function leave(session: Session) {
  useSession.setState(session);
  // Don't keep this patient's records on the phone for the next person.
  resetUpload();
  clearTimelineFilter();
  queryClient.clear();
}

// 401 from any request means the session is over, whichever screen is open.
function checkError(error: unknown) {
  if (error instanceof ApiError && error.status === 401) expireSession();
}

queryClient.getQueryCache().subscribe((event) => {
  if (event.type === 'updated' && event.action.type === 'error') checkError(event.action.error);
});
queryClient.getMutationCache().subscribe((event) => {
  if (event.type === 'updated' && event.action.type === 'error') checkError(event.action.error);
});
useUpload.subscribe(({ error }) => checkError(error));
