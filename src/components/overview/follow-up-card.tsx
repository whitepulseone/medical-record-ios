import { useMutation } from '@tanstack/react-query';
import { CalendarPlus } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LevelChip } from '@/components/level-chip';
import type { HealthSummary } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, radius, spacing } from '@/theme';
import { addFollowUpToCalendar, canAddToCalendar } from '@/utils/add-to-calendar';

const DAY_MS = 24 * 60 * 60 * 1000;

/** The next visit as a calendar page, or a line saying none is booked. */
export function FollowUpCard({ followUp }: { followUp: HealthSummary['followUp'] }) {
  const { t, date, time } = useT();
  const [now] = useState(() => Date.now());
  const daysLeft = followUp ? Math.max(0, Math.ceil((new Date(followUp.date).getTime() - now) / DAY_MS)) : 0;
  return (
    <AppCard style={styles.card}>
      <AppText variant="label" color={colors.slate} accessibilityRole="header">
        {t('ov.followUp')}
      </AppText>
      {followUp ? (
        <>
          <View accessible style={styles.row}>
            <View style={styles.page}>
              <View style={styles.month}>
                <AppText variant="caption" color={colors.white} style={styles.centred}>
                  {date(followUp.date, { month: 'short' })}
                </AppText>
              </View>
              <AppText variant="title" style={styles.centred}>
                {date(followUp.date, { day: 'numeric' })}
              </AppText>
            </View>
            <View style={styles.text}>
              {followUp.doctor ? (
                <AppText variant="bodyStrong" lang="en">
                  {followUp.doctor}
                </AppText>
              ) : null}
              {followUp.clinicName ? (
                <AppText variant="label" lang="en" color={colors.slate}>
                  {followUp.clinicName}
                </AppText>
              ) : null}
              <AppText variant="label" color={colors.slate}>
                {[date(followUp.date, { weekday: 'long' }), followUp.at ? time(followUp.at) : null].filter(Boolean).join(', ')}
              </AppText>
              {followUp.reason ? (
                <AppText variant="label" lang="en" color={colors.slate}>
                  {followUp.reason}
                </AppText>
              ) : null}
            </View>
          </View>
          <LevelChip level="inRange" label={t('ov.inDays', { n: daysLeft })} />
          {canAddToCalendar ? <AddToCalendar followUp={followUp} /> : null}
        </>
      ) : (
        <AppText color={colors.slate}>{t('ov.noFollowUp')}</AppText>
      )}
    </AppCard>
  );
}

function AddToCalendar({ followUp }: { followUp: NonNullable<HealthSummary['followUp']> }) {
  const { t } = useT();
  const add = useMutation({
    mutationFn: () => addFollowUpToCalendar(followUp, t('calendar.eventTitle')),
    onSuccess: (added) => {
      if (added) return;
      Alert.alert(t('calendar.deniedTitle'), t('calendar.denied'), [
        { text: t('common.cancel'), style: 'cancel' },
        { text: t('calendar.openSettings'), onPress: () => Linking.openSettings() },
      ]);
    },
    onError: () => showToast(t('common.error')),
  });
  return (
    <Button
      variant="secondary"
      icon={CalendarPlus}
      label={t('ov.addCalendar')}
      loading={add.isPending}
      onPress={() => add.mutate()}
    />
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.lg },
  page: {
    width: 64,
    overflow: 'hidden',
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  month: { paddingVertical: spacing.xs, backgroundColor: colors.teal },
  centred: { textAlign: 'center' },
  text: { flex: 1, gap: 2 },
});
