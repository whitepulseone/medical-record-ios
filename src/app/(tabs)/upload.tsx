import { ChooseSource } from '@/components/upload/choose-source';
import { UploadStatus } from '@/components/upload/upload-status';
import { useUpload } from '@/state/upload';

export default function UploadScreen() {
  const idle = useUpload((s) => s.status === 'idle');
  return idle ? <ChooseSource /> : <UploadStatus />;
}
