import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { endSession, signInWithPassword } from '@/data/auth';
import { isLive } from '@/data/config';
import { ApiError } from '@/data/errors';
import { queryClient } from '@/data/query-client';

import { clearTimelineFilter } from './timeline-filter';
import { resetUpload, useUpload } from './upload';

interface Session {
  signedIn: boolean;
  /** The server ended the session, so the person must sign in again. */
  expired: boolean;
}

// The browser keeps tokens in memory only, so there a saved "signed in" would be wrong after reloading the page.
const remembersSession = !isLive || Platform.OS !== 'web';

/**
 * Only remembers that someone is signed in. AsyncStorage is not encrypted, so the tokens are in the phone's
 * secure storage instead (`src/data/auth.ts`).
 */
export const useSession = create<Session>()(
  persist((): Session => ({ signedIn: false, expired: false }), {
    name: 'session',
    storage: createJSONStorage(() => AsyncStorage),
    merge: (saved, current) => (remembersSession ? { ...current, ...(saved as Session) } : current),
  }),
);

/**
 * Checks the username and password with Keycloak. Throws `SignInError` when they are refused.
 * Afterwards `src/app/_layout.tsx` swaps Welcome for the app, and back again on sign-out.
 * Without a backend, any username and password open the sample account.
 */
export async function signIn(username: string, password: string) {
  if (isLive) await signInWithPassword(username, password);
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
  if (isLive) endSession();
  // Don't keep this patient's records on the phone for the next person.
  resetUpload();
  clearTimelineFilter();
  queryClient.clear();
}

// 401 from any request means the session is over, whichever screen is open.
function checkError(error: unknown) {
  if (!(error instanceof ApiError)) return;
  if (error.status === 401) expireSession();
  // There are new terms. Loading the account again brings up the page to accept them.
  if (error.code === 'legal_acceptance_required') queryClient.invalidateQueries({ queryKey: ['account'] });
}

queryClient.getQueryCache().subscribe((event) => {
  if (event.type === 'updated' && event.action.type === 'error') checkError(event.action.error);
});
queryClient.getMutationCache().subscribe((event) => {
  if (event.type === 'updated' && event.action.type === 'error') checkError(event.action.error);
});
useUpload.subscribe(({ error }) => checkError(error));
