import { Directory, File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import type { DocumentView } from '@/data/types';

/** Downloaded files wait here only until the next one is opened, or until sign-out. */
const folder = () => new Directory(Paths.cache, 'documents');

/** Deletes any file opened before. The phone's cache is not encrypted, so nothing is left there for long. */
export function clearOpenedDocuments() {
  const dir = folder();
  if (dir.exists) dir.delete();
}

/** Opens a PDF (or any file that isn't an image) in the phone's own viewer and share sheet. */
export async function openDocument(view: DocumentView, name: string) {
  if (typeof view.source === 'number') return;
  clearOpenedDocuments();
  const dir = folder();
  dir.create({ idempotent: true });
  const extension = view.contentType === 'application/pdf' ? 'pdf' : 'bin';
  const file = await File.downloadFileAsync(view.source.uri, new File(dir, `${name}.${extension}`), {
    headers: view.source.headers,
    idempotent: true,
  });
  await shareAsync(file.uri, { mimeType: view.contentType, UTI: extension === 'pdf' ? 'com.adobe.pdf' : undefined });
}
