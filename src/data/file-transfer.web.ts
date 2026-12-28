export const readBytes = async (uri: string) => new Uint8Array(await (await fetch(uri)).arrayBuffer());

export async function putFile(uri: string, url: string, headers: Record<string, string>, signal: AbortSignal) {
  const body = await (await fetch(uri)).blob();
  return (await fetch(url, { method: 'PUT', headers, body, signal })).status;
}
