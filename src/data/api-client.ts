import { actingFor } from './acting';
import { accessToken } from './auth';
import { apiUrl } from './config';
import { ApiError } from './errors';

interface Options {
  /** Sent as JSON. Makes the request a POST, unless `method` says otherwise. */
  body?: object;
  method?: 'PUT';
  signal?: AbortSignal;
  /** Always as the signed-in patient, even while viewing a family member's records. */
  asSelf?: boolean;
}

/**
 * The headers that make a request come from the signed-in patient. While they view a family member's records,
 * `x-acting-as` asks the server to answer for that person; the server checks the family member allowed it.
 */
export async function authHeaders(asSelf = false): Promise<Record<string, string>> {
  const person = asSelf ? null : actingFor();
  return { Authorization: `Bearer ${await accessToken()}`, ...(person ? { 'x-acting-as': person.patientId } : null) };
}

/** Calls the API gateway as the signed-in patient. `path` starts after "/api". */
export async function api<T>(path: string, { body, method, signal, asSelf }: Options = {}): Promise<T> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: method ?? (body ? 'POST' : 'GET'),
    headers: { ...(await authHeaders(asSelf)), ...(body ? { 'Content-Type': 'application/json' } : null) },
    body: body && JSON.stringify(body),
    signal,
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => null);
    throw new ApiError(response.status, response.headers.get('x-request-id') ?? undefined, problem?.code);
  }
  return response.json();
}
