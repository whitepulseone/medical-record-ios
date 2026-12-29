import { focusManager, QueryClient } from '@tanstack/react-query';
import { AppState, Platform } from 'react-native';

import { ApiError } from './errors';
import './online';

const MAX_RETRIES = 3;

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Trying again doesn't help when the server refused the request, such as "sign in again".
      retry: (count, error) => !(error instanceof ApiError && error.status < 500) && count < MAX_RETRIES,
    },
    // Fail at once without a connection. By default a share would wait, and be sent later without asking.
    mutations: { networkMode: 'always' },
  },
});

// TanStack Query notices a browser tab coming back, but not an app. Without this, data on screen
// would stay as it was when the app went to the background, even the next day.
if (Platform.OS !== 'web') {
  focusManager.setEventListener((setFocused) => {
    const subscription = AppState.addEventListener('change', (state) => setFocused(state === 'active'));
    return () => subscription.remove();
  });
}
