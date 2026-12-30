import { ActingBlocked } from '@/components/acting-blocked';
import { ChooseSource } from '@/components/upload/choose-source';
import { UploadStatus } from '@/components/upload/upload-status';
import { useActing } from '@/data/acting';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';

export default function UploadScreen() {
  const { t } = useT();
  const idle = useUpload((s) => s.status === 'idle');
  const person = useActing((s) => s.person);
  // A family member may let the patient view their records without letting them upload.
  if (person && !person.canUpload) {
    return <ActingBlocked title={t('nav.upload')} message={t('acting.noUpload', { name: person.name })} />;
  }
  return idle ? <ChooseSource /> : <UploadStatus />;
}
