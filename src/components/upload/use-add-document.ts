import { repository } from '@/data/repository';
import type { DocumentFile } from '@/data/types';
import { useT } from '@/state/settings';
import { startUpload, useUpload } from '@/state/upload';
import { askToConfirm, showError } from '@/utils/dialogs';
import { discardCopy, fileProblem } from '@/utils/document-files';

/** Gets a file and starts uploading it. Resolves to false if the person closed the picker or the file can't be used. */
export function useAddDocument() {
  const { t, date } = useT();
  return async (getFile: () => Promise<DocumentFile | null>) => {
    // A second file while the first is still being got ready would cancel the first one's upload.
    if (useUpload.getState().preparing) return false;
    try {
      const file = await getFile();
      if (!file) return false;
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
      startUpload(file);
      return true;
    } catch {
      showError(t('common.error'));
      return false;
    }
  };
}
