// Set in `.env.local`; see `.env.example`. These addresses end up in the app, so never put a secret here.
const trim = (url?: string) => url?.replace(/\/+$/, '');

/** The API gateway, such as "http://localhost:3000/api". */
export const apiUrl = trim(process.env.EXPO_PUBLIC_API_URL) ?? '';
const keycloakUrl = trim(process.env.EXPO_PUBLIC_KEYCLOAK_URL) ?? '';

/** Without a backend address the app runs on sample data. */
export const isLive = apiUrl !== '';

if (isLive && !keycloakUrl) throw new Error('Set EXPO_PUBLIC_KEYCLOAK_URL as well as EXPO_PUBLIC_API_URL');

/**
 * The Keycloak client the app signs in as. "medifo-mobile" is the app's own; the hosted server doesn't have it yet,
 * so `.env.local` can name the web app's client instead while testing.
 */
export const keycloakClientId = process.env.EXPO_PUBLIC_KEYCLOAK_CLIENT_ID || 'medifo-mobile';

export const openIdUrl = `${keycloakUrl}/realms/patient-records/protocol/openid-connect`;
