import { File } from 'expo-file-system';

export const readBytes = (uri: string) => new File(uri).bytes();

/** Sends a file straight to storage. Resolves to the HTTP status. */
export async function putFile(uri: string, url: string, headers: Record<string, string>, signal: AbortSignal) {
  const { status } = await new File(uri).upload(url, {
    httpMethod: 'PUT',
    headers,
    signal,
    sessionType: 'foreground',
  });
  return status;
}
