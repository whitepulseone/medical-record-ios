import { accessToken } from './auth';
import { apiUrl } from './config';
import { ApiError } from './errors';

interface Options {
  /** Sent as JSON. Makes the request a POST, unless `method` says otherwise. */
  body?: object;
  method?: 'PUT';
  signal?: AbortSignal;
}

/** Calls the API gateway as the signed-in patient. `path` starts after "/api". */
export async function api<T>(path: string, { body, method, signal }: Options = {}): Promise<T> {
  const token = await accessToken();
  const response = await fetch(`${apiUrl}${path}`, {
    method: method ?? (body ? 'POST' : 'GET'),
    headers: { Authorization: `Bearer ${token}`, ...(body ? { 'Content-Type': 'application/json' } : null) },
    body: body && JSON.stringify(body),
    signal,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, response.headers.get('x-request-id') ?? undefined, problem?.code);
  }
  return response.json();
}
