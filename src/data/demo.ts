import { isLive } from './config';

/**
 * The demo account, for showing the app to people. It opens the fictional sample records and never talks to
 * the server, so it works without a connection. Sign-up refuses this username, so no real account can take it.
 */
export const DEMO_USERNAME = 'demo';
const DEMO_PASSWORD = 'demo';

export const isDemoLogin = (username: string, password: string) =>
  username.trim().toLowerCase() === DEMO_USERNAME && password === DEMO_PASSWORD;

// Without a backend address every account is the demo.
let demo = !isLive;

/** Whether the screens get the sample records. Set by the session (`src/state/session.ts`). */
export const isDemo = () => demo;

export function setDemo(on: boolean) {
  demo = on || !isLive;
}
