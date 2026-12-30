import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { endSession, signInWithPassword, signUpWithForm, type NewAccount } from '@/data/auth';
import { setActingFor } from '@/data/acting';
import { isLive } from '@/data/config';
import { isDemoLogin, setDemo } from '@/data/demo';
import { clearOpenedDocuments } from '@/utils/open-document';
import { ApiError } from '@/data/errors';
import { queryClient } from '@/data/query-client';

import { clearTimelineFilter } from './timeline-filter';
import { resetUpload, useUpload } from './upload';

interface Session {
  signedIn: boolean;
  /** The server ended the session, so the person must sign in again. */
  expired: boolean;
  /** The demo account, which shows the sample records (`src/data/demo.ts`). */
  demo: boolean;
}

// The browser keeps tokens in memory only, so there a saved "signed in" would be wrong after reloading the page.
const remembersSession = !isLive || Platform.OS !== 'web';

/**
 * Only remembers that someone is signed in. AsyncStorage is not encrypted, so the tokens are in the phone's
 * secure storage instead (`src/data/auth.ts`).
 */
export const useSession = create<Session>()(
  persist((): Session => ({ signedIn: false, expired: false, demo: false }), {
    name: 'session',
    storage: createJSONStorage(() => AsyncStorage),
    // The demo needs no tokens, so it can be remembered everywhere.
    merge: (saved, current) =>
      remembersSession || (saved as Session | undefined)?.demo ? { ...current, ...(saved as Session) } : current,
  }),
);

// The screens' data comes from the sample records while the demo is signed in.
useSession.subscribe(({ demo }) => setDemo(demo));

/**
 * Checks the username and password with Keycloak. Throws `SignInError` when they are refused.
 * Afterwards `src/app/_layout.tsx` swaps the sign-in page for the app, and back again on sign-out.
 * The demo account, or any account without a backend, opens the sample records.
 */
export async function signIn(username: string, password: string) {
  const demo = !isLive || isDemoLogin(username, password);
  if (!demo) await signInWithPassword(username, password);
  start(demo);
}

/** Makes a Keycloak account and signs in to it. Throws `SignUpError`. Without a backend, opens the sample records. */
export async function signUp(account: NewAccount) {
  if (isLive) await signUpWithForm(account);
  start(!isLive);
}

function start(demo: boolean) {
  // Nothing from an earlier account may show in this one.
  queryClient.clear();
  setDemo(demo);
  useSession.setState({ signedIn: true, expired: false, demo });
}

export function signOut() {
  leave({ signedIn: false, expired: false, demo: false });
}

/** Shows "Please sign in again" instead of Welcome. */
export function expireSession() {
  if (useSession.getState().signedIn) leave({ signedIn: false, expired: true, demo: false });
}

function leave(session: Session) {
  const wasDemo = useSession.getState().demo;
  useSession.setState(session);
  if (isLive && !wasDemo) endSession();
  // Don't keep this patient's records on the phone for the next person.
  resetUpload();
  clearTimelineFilter();
  clearOpenedDocuments();
  setActingFor(null);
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
