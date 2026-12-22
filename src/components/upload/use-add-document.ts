import type { DocumentFile } from '@/data/types';
import { useT } from '@/state/settings';
import { startUpload } from '@/state/upload';
import { showError } from '@/utils/dialogs';
import { fileProblem } from '@/utils/document-files';

/** Gets a file and starts uploading it. Resolves to false if the person closed the picker or the file can't be used. */
export function useAddDocument() {
  const { t } = useT();
  return async (getFile: () => Promise<DocumentFile | null>) => {
    try {
      const file = await getFile();
      if (!file) return false;
      const problem = fileProblem(file);
      if (problem) {
        showError(t(problem));
        return false;
      }
      startUpload(file);
      return true;
    } catch {
      showError(t('common.error'));
      return false;
    }
  };
}
