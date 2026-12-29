import { CryptoDigestAlgorithm, digest, randomUUID } from 'expo-crypto';

import { api } from './api-client';
import { categoryOf } from './document-kinds';
import type { ApiUploadSession, DocumentStatus } from './api-types';
import { CheckPendingError, FileRejectedError } from './errors';
import { putFile, readBytes } from './file-transfer';
import type { Repository } from './repository';
import type { DocumentFile } from './types';

const POLL_MS = 1500;
const MAX_POLLS = 80;
const DUPLICATE_CHECK_MS = 8000;

/** One key per chosen file. Trying again then carries on with the same document, instead of adding it twice. */
const keys = new WeakMap<DocumentFile, string>();

export const uploadDocument: Repository['uploadDocument'] = async ({ type, date, file }, { signal, onStep }) => {
  onStep(0);
  const key = keys.get(file) ?? randomUUID();
  keys.set(file, key);

  const bytes = await readBytes(file.uri);
  const { documentId, uploadUrl, headers = {} } = await api<ApiUploadSession>('/documents/upload-sessions', {
    signal,
    body: {
      idempotencyKey: key,
      category: categoryOf(type),
      docType: type,
      contentType: file.mimeType,
      size: bytes.byteLength,
      sha256: await sha256(bytes),
      documentDate: date,
      fileName: file.name.slice(0, 200),
    },
  });
  const path = `/documents/documents/${encodeURIComponent(documentId)}`;
  if (uploadUrl) {
    // The address itself gives permission. Our token must not go to the file storage.
    const status = await putFile(file.uri, uploadUrl, headers, signal);
    if (status < 200 || status >= 300) throw new Error(`The file storage answered ${status}`);
    await api(`${path}/complete`, { body: {}, signal });
  }

  onStep(1);
  await waitForCheck(path, file, signal);
  onStep(2);
};

async function waitForCheck(path: string, file: DocumentFile, signal: AbortSignal) {
  for (let i = 0; i < MAX_POLLS; i++) {
    const { status } = await api<{ status: DocumentStatus }>(path, { signal });
    if (status === 'available') return;
    if (status === 'rejected') {
      keys.delete(file);
      throw new FileRejectedError();
    }
    await new Promise((resolve) => setTimeout(resolve, POLL_MS));
    signal.throwIfAborted();
  }
  // The file is on the server. Sending it again would only add a second copy once the check catches up.
  throw new CheckPendingError();
}

/** When this same file was uploaded before, by its checksum. Older servers can't tell, so they say null. */
export async function findDuplicate(file: DocumentFile) {
  // The check is a courtesy: on a slow connection, give up rather than hold up the upload.
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DUPLICATE_CHECK_MS);
  try {
    const sha = await sha256(await readBytes(file.uri));
    const { duplicate } = await api<{ duplicate: { createdAt: string } | null }>(`/documents/duplicates?sha256=${sha}`, {
      signal: controller.signal,
    });
    return duplicate?.createdAt ?? null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function sha256(bytes: Uint8Array<ArrayBuffer>) {
  const hash = await digest(CryptoDigestAlgorithm.SHA256, bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}
