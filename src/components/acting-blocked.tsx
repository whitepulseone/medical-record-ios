import { Lock } from 'lucide-react-native';

import { AppCard } from '@/components/app-card';
import { MessageState } from '@/components/message-state';
import { Screen } from '@/components/screen';

/** A tab that can't be used for a family member. The banner above it has the way back. */
export function ActingBlocked({ title, message }: { title: string; message: string }) {
  return (
    <Screen title={title}>
      <AppCard padded={false}>
        <MessageState icon={Lock} title={message} />
      </AppCard>
    </Screen>
  );
}
