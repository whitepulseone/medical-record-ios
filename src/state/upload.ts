import { onlineManager } from '@tanstack/react-query';
import { create } from 'zustand';

import { CheckPendingError } from '@/data/errors';
import { waitUntilOnline } from '@/data/online';
import { queryClient } from '@/data/query-client';
import { repository } from '@/data/repository';
import type { DocumentFile, DocumentType } from '@/data/types';
import { toDay } from '@/utils/dates';
import { discardCopy } from '@/utils/document-files';

interface UploadState {
  type: DocumentType;
  /** The date on the document, or null until one is picked, which means today. */
  date: string | null;
  /** The patient doesn't know the date on the document. */
  dateUnknown: boolean;
  file: DocumentFile | null;
  status: 'idle' | 'working' | 'done' | 'failed';
  /** 0 uploading, 1 checking the file, 2 reading or saving it. */
  step: number;
  /** Why it failed. */
  error: unknown;
  /** The server has the file, but its safety check is still running. */
  stillChecking: boolean;
  /** Getting a chosen file ready, before the upload starts. */
  preparing: boolean;
}

const initial: UploadState = {
  type: 'prescription',
  date: null,
  dateUnknown: false,
  file: null,
  status: 'idle',
  step: 0,
  error: null,
  stillChecking: false,
  preparing: false,
};

/** Kept outside the Upload screen, so an upload carries on when the person opens another tab. */
export const useUpload = create<UploadState>()(() => initial);

let controller: AbortController | null = null;

export function startUpload(file: DocumentFile) {
  useUpload.setState({ file });
  return retryUpload();
}

export async function retryUpload() {
  const { type, date, dateUnknown, file } = useUpload.getState();
  if (!file) return;
  controller?.abort();
  const { signal } = (controller = new AbortController());
  // An upload that was cancelled must not change the screen any more.
  const update = (state: Partial<UploadState>) => {
    if (!signal.aborted) useUpload.setState(state);
  };

  const send = async () => {
    update({ status: 'working', step: 0, error: null, stillChecking: false });
    await waitUntilOnline(signal);
    try {
      await repository.uploadDocument(
        { type, date: dateUnknown ? null : (date ?? toDay(new Date())), file },
        { signal, onStep: (step) => update({ step }) },
      );
    } catch (error) {
      if (signal.aborted || onlineManager.isOnline()) throw error;
      // The connection dropped. Start again when it is back.
      await send();
    }
  };

  const refresh = () =>
    ['timeline', 'shareable-records', 'notifications'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  try {
    await send();
    update({ status: 'done' });
    refresh();
  } catch (error) {
    if (error instanceof CheckPendingError) {
      update({ status: 'done', stillChecking: true });
      refresh();
    } else {
      update({ status: 'failed', error });
    }
  }
}

/** Cancels, and goes back to choosing a file. The type and date stay as they were. */
export function dropFile() {
  controller?.abort();
  const { file } = useUpload.getState();
  if (file) discardCopy(file);
  useUpload.setState({ file: null, status: 'idle', step: 0 });
}

/** Starts again from an empty form. */
export function resetUpload() {
  dropFile();
  useUpload.setState(initial);
}
