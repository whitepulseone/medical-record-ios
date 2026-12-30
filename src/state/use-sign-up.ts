import { useState } from 'react';

import { SignUpError, type NewAccount, type SignUpProblem } from '@/data/auth';
import { DEMO_USERNAME } from '@/data/demo';
import type { TextKey } from '@/i18n';

import { signUp } from './session';

export type SignUpField = keyof NewAccount | 'confirm';
export type FieldErrors = Partial<Record<SignUpField, TextKey>>;

const MIN_PASSWORD = 8;

const problemText: Record<SignUpProblem['field'], Partial<Record<SignUpProblem['reason'], TextKey>>> = {
  username: { taken: 'signUp.usernameTaken', invalid: 'signUp.usernameInvalid' },
  email: { taken: 'signUp.emailTaken', invalid: 'signUp.emailInvalid' },
  password: { weak: 'signUp.passwordWeak', different: 'signUp.passwordsDiffer' },
  firstName: { missing: 'signUp.required' },
  lastName: { missing: 'signUp.required' },
};

/** The same checks Keycloak makes, so most mistakes show at once and in the app's language. */
export function checkAccount(account: NewAccount, confirm: string): FieldErrors {
  const errors: FieldErrors = {};
  if (!account.firstName) errors.firstName = 'signUp.required';
  if (!account.lastName) errors.lastName = 'signUp.required';
  if (!account.email) errors.email = 'signUp.required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.email)) errors.email = 'signUp.emailInvalid';
  if (!account.username) errors.username = 'signUp.required';
  else if (account.username.toLowerCase() === DEMO_USERNAME) errors.username = 'signUp.usernameTaken';
  else if (account.username.length < 3 || /\s/.test(account.username)) errors.username = 'signUp.usernameInvalid';
  if (account.password.length < MIN_PASSWORD || account.password.toLowerCase() === account.username.toLowerCase()) {
    errors.password = 'signUp.passwordWeak';
  }
  if (confirm !== account.password) errors.confirm = 'signUp.passwordsDiffer';
  return errors;
}

/** For the sign-up form: whether it is busy, what is wrong with each field, and any message for the whole form. */
export function useSignUp() {
  const [busy, setBusy] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [message, setMessage] = useState<TextKey | null>(null);

  const start = async (account: NewAccount, confirm: string) => {
    if (busy) return;
    const errors = checkAccount(account, confirm);
    setFieldErrors(errors);
    setMessage(null);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      await signUp(account);
    } catch (problem) {
      if (problem instanceof SignUpError && problem.reason === 'refused' && problem.problems.length > 0) {
        setFieldErrors(
          Object.fromEntries(
            problem.problems.map(({ field, reason }) => [
              reason === 'different' ? 'confirm' : field,
              problemText[field][reason] ?? 'signUp.failed',
            ]),
          ),
        );
      } else {
        setMessage(problem instanceof SignUpError && problem.reason === 'verifyEmail' ? 'signUp.verifyEmail' : 'signUp.failed');
      }
    }
    setBusy(false);
  };

  return { start, busy, fieldErrors, message };
}
