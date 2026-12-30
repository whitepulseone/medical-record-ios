import {
  AuthRequest,
  exchangeCodeAsync,
  makeRedirectUri,
  refreshAsync,
  TokenError,
  type TokenResponse,
} from 'expo-auth-session';
import { randomUUID } from 'expo-crypto';
import { maybeCompleteAuthSession } from 'expo-web-browser';

import type { Lang } from '@/i18n';

import { keycloakClientId as clientId, openIdUrl, signUpRedirectUri } from './config';
import { ApiError } from './errors';
import { tokenStore } from './token-store';

export type SignInMethod = 'signIn' | 'signUp' | 'google';

const redirectUri = makeRedirectUri({ native: 'medifo://auth', path: 'sign-in' });
const tokenEndpoint = `${openIdUrl}/token`;

/** Ask for a new access token a little early, so it can't run out on the way to the server. */
const MARGIN_MS = 30_000;

interface Tokens {
  access: string;
  refresh: string;
  expiresAt: number;
}

let tokens: Tokens | null = null;
let refreshing: Promise<string> | null = null;
/** Goes up at every sign-in and sign-out, so a late answer can't bring back an old session. */
let session = 0;

// In the browser, sign-in opens this same app in a small window. This hands the answer back and closes it.
maybeCompleteAuthSession();

/** Why a username and password were refused. */
export class SignInError extends Error {
  constructor(readonly reason: 'wrongDetails' | 'notReady') {
    super(`Sign-in refused: ${reason}`);
  }
}

/**
 * Signs in with the username and password typed into the app. Google sign-in and password resets need
 * Keycloak's own page. It only works with a Keycloak client that allows "direct access grants".
 */
export async function signInWithPassword(username: string, password: string) {
  const response = await fetch(tokenEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'password', client_id: clientId, username, password, scope: 'openid' }).toString(),
  });
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    // Keycloak gives one answer for a wrong password and an unknown username, so nobody can find out which accounts exist.
    if (body?.error === 'invalid_grant') {
      throw new SignInError(/not fully set up/i.test(body.error_description ?? '') ? 'notReady' : 'wrongDetails');
    }
    throw new Error(`Keycloak answered ${response.status}: ${body?.error ?? 'no details'}`);
  }
  session += 1;
  await keep({ accessToken: body.access_token, refreshToken: body.refresh_token, expiresIn: body.expires_in });
}

export interface NewAccount {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
}

/** A field of the sign-up form, and why Keycloak refused it. */
export type SignUpProblem =
  | { field: 'username'; reason: 'taken' | 'invalid' }
  | { field: 'email'; reason: 'taken' | 'invalid' }
  | { field: 'password'; reason: 'weak' | 'different' }
  | { field: 'firstName' | 'lastName'; reason: 'missing' };

export class SignUpError extends Error {
  /** `verifyEmail`: the account was made, but Keycloak wants the email confirmed before the first sign-in. */
  constructor(
    readonly reason: 'refused' | 'verifyEmail' | 'failed',
    readonly problems: SignUpProblem[] = [],
  ) {
    super(`Sign-up failed: ${reason}`);
  }
}

const decodeHtml = (text: string) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .trim();

/** Reads the messages Keycloak writes under each field of its sign-up form. */
function problemsIn(html: string): SignUpProblem[] {
  const problems: SignUpProblem[] = [];
  for (const [, field, message] of html.matchAll(/id="input-error-([\w-]+)"[^>]*>([^<]*)</g)) {
    const taken = /exists/i.test(message);
    if (field === 'username') problems.push({ field, reason: taken ? 'taken' : 'invalid' });
    else if (field === 'email') problems.push({ field, reason: taken ? 'taken' : 'invalid' });
    else if (field === 'password') problems.push({ field, reason: 'weak' });
    else if (field === 'password-confirm') problems.push({ field: 'password', reason: 'different' });
    else if (field === 'firstName' || field === 'lastName') problems.push({ field, reason: 'missing' });
  }
  return problems;
}

/**
 * Makes a patient account by filling in Keycloak's own sign-up form, as the web app's "Create account" does,
 * then signs in. Keycloak has no sign-up API for apps, so this reads its form page. On the phone, the cookies
 * that tie the two requests together are kept by the system.
 * Throws `SignUpError`.
 */
export async function signUpWithForm(account: NewAccount) {
  // Keycloak asks for PKCE. The code it sends back is never used: the app signs in with the password instead.
  const challenge = (randomUUID() + randomUUID()).replace(/-/g, '');
  const formUrl = `${openIdUrl}/registrations?${new URLSearchParams({
    client_id: clientId,
    response_type: 'code',
    scope: 'openid',
    redirect_uri: signUpRedirectUri,
    code_challenge: challenge,
    code_challenge_method: 'S256',
    // Shows the empty form even if an earlier sign-up left a Keycloak session on the phone.
    prompt: 'login',
    // The messages are read by `problemsIn`, so they must be in English. The app shows its own words.
    ui_locales: 'en',
  })}`;

  let action: string | undefined;
  try {
    const page = await (await fetch(formUrl, { credentials: 'include' })).text();
    action = page.match(/id="kc-register-form"[^>]*action="([^"]+)"/)?.[1];
  } catch {
    throw new SignUpError('failed');
  }
  if (!action) throw new SignUpError('failed');

  try {
    const response = await fetch(decodeHtml(action), {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        username: account.username,
        password: account.password,
        'password-confirm': account.password,
      }).toString(),
    });
    const page = await response.text();
    // Keycloak shows the form again when it refuses something.
    if (page.includes('id="kc-register-form"')) throw new SignUpError('refused', problemsIn(page));
  } catch (error) {
    if (error instanceof SignUpError) throw error;
    // On success Keycloak sends the phone on to the redirect address, which `fetch` may not be able to open.
    // Signing in below tells whether the account was made.
  }

  try {
    await signInWithPassword(account.username, account.password);
  } catch (error) {
    if (error instanceof SignInError && error.reason === 'notReady') throw new SignUpError('verifyEmail');
    throw new SignUpError('failed');
  }
}

/** Opens Keycloak's own page. Resolves to false if the person closed it. Not used while the app has its own form. */
export async function openSignIn(method: SignInMethod, lang: Lang) {
  const request = new AuthRequest({
    clientId,
    redirectUri,
    scopes: ['openid', 'profile', 'email'],
    extraParams: { ui_locales: lang, ...(method === 'google' ? { kc_idp_hint: 'google' } : null) },
  });
  const result = await request.promptAsync(
    { authorizationEndpoint: `${openIdUrl}/${method === 'signUp' ? 'registrations' : 'auth'}` },
    // Leaves no Keycloak cookie on the phone, so after signing out the next person can't get back in.
    { preferEphemeralSession: true },
  );
  if (result.type === 'error') throw result.error ?? new Error('Sign-in failed');
  if (result.type !== 'success') return false;

  const response = await exchangeCodeAsync(
    { clientId, redirectUri, code: result.params.code, extraParams: { code_verifier: request.codeVerifier ?? '' } },
    { tokenEndpoint },
  );
  session += 1;
  await keep(response);
  return true;
}

/** Forgets the tokens at once, then tells Keycloak. Without a connection, Keycloak ends the session by itself later. */
export async function endSession() {
  const current = tokens?.refresh;
  session += 1;
  tokens = null;
  refreshing = null;
  try {
    const refresh = current ?? (await tokenStore.load());
    await tokenStore.clear();
    if (!refresh) return;
    await fetch(`${openIdUrl}/logout`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ client_id: clientId, refresh_token: refresh }).toString(),
    });
  } catch {
    // The person is signed out on this phone either way.
  }
}

/** A token the server will accept. Throws a 401 `ApiError` when the person has to sign in again. */
export async function accessToken() {
  if (tokens && Date.now() < tokens.expiresAt - MARGIN_MS) return tokens.access;
  // Each refresh token works only once, so requests made at the same time must share one refresh.
  if (!refreshing) {
    const current = refresh().finally(() => {
      if (refreshing === current) refreshing = null;
    });
    refreshing = current;
  }
  return refreshing;
}

async function refresh() {
  const startedIn = session;
  const refreshToken = tokens?.refresh ?? (await tokenStore.load());
  if (!refreshToken) throw new ApiError(401);
  let response: TokenResponse;
  try {
    response = await refreshAsync({ clientId, refreshToken }, { tokenEndpoint });
  } catch (error) {
    if (error instanceof TokenError && error.code === 'invalid_grant') throw new ApiError(401);
    throw error;
  }
  if (startedIn !== session) throw new Error('Signed out');
  return keep(response);
}

async function keep({
  accessToken: access,
  refreshToken,
  expiresIn = 0,
}: Pick<TokenResponse, 'accessToken' | 'refreshToken' | 'expiresIn'>) {
  if (!refreshToken) throw new Error('Keycloak sent no refresh token');
  tokens = { access, refresh: refreshToken, expiresAt: Date.now() + expiresIn * 1000 };
  await tokenStore.save(refreshToken);
  return access;
}
