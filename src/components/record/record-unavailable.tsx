import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { FileX } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/button';
import { MessageState } from '@/components/message-state';
import type { Entry } from '@/data/types';
import { useT } from '@/state/settings';
import { openWholeTimeline } from '@/state/timeline-filter';

function backToTimeline() {
  // Also closes this page when it was opened from Overview.
  if (router.canDismiss()) router.dismissAll();
  openWholeTimeline();
}

/** For a record that was withdrawn, or that this patient may no longer see. */
export function RecordUnavailable({ id }: { id: string }) {
  const { t } = useT();
  // The list may still know which clinic it came from.
  const known = useQueryClient().getQueryData<Entry[]>(['timeline'])?.find((entry) => entry.id === id);
  const contact = known?.clinic ? t('record.contact', { clinic: known.clinic.name }) : t('record.contactClinic');
  return (
    <View style={styles.page}>
      <View accessibilityRole="alert" style={styles.message}>
        <MessageState
          large
          icon={FileX}
          tone="neutral"
          title={t('record.notFound')}
          message={`${t('record.notFoundDesc')}\n\n${contact}`}
        />
      </View>
      <Button label={t('record.backToTimeline')} onPress={backToTimeline} />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1 },
  message: { flexGrow: 1, justifyContent: 'center' },
});
