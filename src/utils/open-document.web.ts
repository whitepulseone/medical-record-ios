import type { DocumentView } from '@/data/types';

/** Nothing is kept in the browser. */
export function clearOpenedDocuments() {}

/** Opens the file in a new browser tab. */
export async function openDocument(view: DocumentView) {
  if (typeof view.source === 'number') return;
  const response = await fetch(view.source.uri, { headers: view.source.headers });
  if (!response.ok) throw new Error(`The file could not be loaded: ${response.status}`);
  window.open(URL.createObjectURL(await response.blob()), '_blank', 'noopener');
}
