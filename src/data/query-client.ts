import { QueryClient } from '@tanstack/react-query';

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
