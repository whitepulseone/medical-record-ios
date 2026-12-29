import { repository } from '@/data/repository';
import type { DocumentFile } from '@/data/types';
import { useT } from '@/state/settings';
import { startUpload, useUpload } from '@/state/upload';
import { askToConfirm, showError } from '@/utils/dialogs';
import { discardCopy, fileProblem } from '@/utils/document-files';

/**
 * Gets a file and starts uploading it. Resolves to false if the person closed the picker, the file can't be
 * used, or `signal` was aborted first, such as by closing the scanner while the file was being got ready.
 */
export function useAddDocument() {
  const { t, date } = useT();
  return async (getFile: () => Promise<DocumentFile | null>, signal?: AbortSignal) => {
    // A second file while the first is still being got ready would cancel the first one's upload.
    if (useUpload.getState().preparing) return false;
    try {
      const file = await getFile();
      if (!file) return false;
      // Closed while the photo was being taken: drop it.
      const closedMeanwhile = () => {
        if (!signal?.aborted) return false;
        discardCopy(file);
        return true;
      };
      if (closedMeanwhile()) return false;
      const problem = fileProblem(file);
      if (problem) {
        showError(t(problem));
        return false;
      }
      // The same file already in the records: ask before saving a second copy. The screen shows it is busy meanwhile.
      useUpload.setState({ preparing: true });
      const uploadedOn = await repository.findDuplicate(file).finally(() => useUpload.setState({ preparing: false }));
      if (uploadedOn) {
        const again = await askToConfirm({
          title: t('upload.duplicateTitle'),
          message: t('pt.duplicate', { date: date(uploadedOn) }),
          cancel: t('common.cancel'),
          confirm: t('pt.sendAnyway'),
        });
        if (!again) {
          discardCopy(file);
          return false;
        }
      }
      if (closedMeanwhile()) return false;
      startUpload(file);
      return true;
    } catch {
      showError(t('common.error'));
      return false;
    }
  };
}
