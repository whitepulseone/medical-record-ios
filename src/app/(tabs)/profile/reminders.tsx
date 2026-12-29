import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ListGroup, OptionRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { SubPage } from '@/components/sub-page';
import { repository } from '@/data/repository';
import type { ReminderSettings } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';

const channels: { value: ReminderSettings['channel']; label: TextKey }[] = [
  { value: 'none', label: 'prof.channel.none' },
  { value: 'sms', label: 'prof.channel.sms' },
  { value: 'email', label: 'share.email' },
];

/** Whether to get reminders for appointments and new results, and where besides the app. */
export default function RemindersScreen() {
  const settings = useQuery({ queryKey: ['reminders'], queryFn: repository.getReminderSettings });
  return (
    <SubPage aboveTabBar>
      {settings.isPending ? <LoadingState rows={2} /> : null}
      {settings.isError ? <ErrorState error={settings.error} onRetry={() => settings.refetch()} /> : null}
      {settings.data ? <Form saved={settings.data} /> : null}
    </SubPage>
  );
}

function Form({ saved }: { saved: ReminderSettings }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState(saved);
  const save = useMutation({
    mutationFn: repository.saveReminderSettings,
    onSuccess: () => {
      showToast(t('common.saved'));
      return queryClient.invalidateQueries({ queryKey: ['reminders'] });
    },
    onError: () => showToast(t('common.error')),
  });
  return (
    <>
      <ListGroup>
        <OptionRow
          role="checkbox"
          title={t('prof.sendReminders')}
          selected={settings.reminders}
          onPress={() => setSettings({ ...settings, reminders: !settings.reminders })}
        />
      </ListGroup>
      {settings.reminders ? (
        <ListGroup title={t('prof.channel')}>
          {channels.map(({ value, label }) => (
            <OptionRow
              key={value}
              role="radio"
              title={t(label)}
              selected={settings.channel === value}
              onPress={() => setSettings({ ...settings, channel: value })}
            />
          ))}
        </ListGroup>
      ) : null}
      <AppText variant="label" color={colors.slate} style={styles.note}>
        {t('prof.reminderNote')}
      </AppText>
      <View style={styles.footer}>
        <Button label={t('common.save')} onPress={() => save.mutate(settings)} loading={save.isPending} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  note: { paddingHorizontal: spacing.lg },
  footer: { marginTop: 'auto' },
});
