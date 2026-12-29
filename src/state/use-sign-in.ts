import { useState } from 'react';

import { SignInError } from '@/data/auth';
import type { TextKey } from '@/i18n';

import { signIn } from './session';

const messages: Record<SignInError['reason'], TextKey> = {
  wrongDetails: 'auth.wrongDetails',
  notReady: 'auth.notReady',
};

/** For the sign-in form: whether it is busy, and why the last try failed. */
export function useSignIn() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<TextKey | null>(null);

  const start = async (username: string, password: string) => {
    if (busy || !username || !password) return;
    setBusy(true);
    setError(null);
    try {
      await signIn(username, password);
    } catch (problem) {
      setError(problem instanceof SignInError ? messages[problem.reason] : 'auth.failed');
    }
    setBusy(false);
  };

  return { start, busy, error };
}
