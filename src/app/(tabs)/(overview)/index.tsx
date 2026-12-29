import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Clock, Plus, Share2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ErrorState, LoadingState } from '@/components/message-state';
import { Notice } from '@/components/notice';
import { BloodPressureCard } from '@/components/overview/blood-pressure-card';
import { FollowUpCard } from '@/components/overview/follow-up-card';
import { HealthTrends } from '@/components/overview/health-trends';
import { LatestRecords } from '@/components/overview/latest-records';
import { MedicinesCard } from '@/components/overview/medicines-card';
import { NewUser } from '@/components/overview/new-user';
import { RiskPoints } from '@/components/overview/risk-points';
import { Screen } from '@/components/screen';
import { repository } from '@/data/repository';
import type { Entry, HealthSummary } from '@/data/types';
import { useAccount } from '@/data/use-account';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { toDay } from '@/utils/dates';

function greeting(hour: number): TextKey {
  if (hour < 12) return 'ov.greet.morning';
  return hour < 17 ? 'ov.greet.afternoon' : 'ov.greet.evening';
}

/** The same sections as the web app's Overview, one under the other. */
export default function OverviewScreen() {
  const { t } = useT();
  const account = useAccount();
  const timeline = useQuery({ queryKey: ['timeline'], queryFn: repository.getTimeline });
  const summary = useQuery({ queryKey: ['health-summary'], queryFn: repository.getHealthSummary });
  const firstName = account.data?.name.split(' ')[0] ?? '';

  const retry = () => {
    if (timeline.isError) timeline.refetch();
    if (summary.isError) summary.refetch();
  };

  const content = () => {
    if (timeline.data && summary.data) return <Overview entries={timeline.data} summary={summary.data} />;
    if (timeline.isError || summary.isError) return <ErrorState error={timeline.error ?? summary.error} onRetry={retry} />;
    return <LoadingState />;
  };

  return (
    <Screen title={firstName ? t(greeting(new Date().getHours()), { name: firstName }) : t('nav.overview')}>
      {content()}
    </Screen>
  );
}

function Overview({ entries, summary }: { entries: Entry[]; summary: HealthSummary }) {
  const { t, date } = useT();
  const waiting = entries.filter((entry) => entry.status === 'pendingReview').length;
  const isNew =
    entries.length === 0 &&
    summary.bloodPressure.length === 0 &&
    summary.medicines.length === 0 &&
    Object.keys(summary.latest).length === 0;
  return (
    <>
      <AppText color={colors.slate} style={styles.sub}>
        {t('ov.sub', { date: date(entries.find((entry) => entry.clinicalDate)?.clinicalDate ?? toDay(new Date())) })}
      </AppText>
      <View style={styles.actions}>
        <Button
          variant="secondary"
          icon={Share2}
          label={t('ov.shareClinic')}
          onPress={() => router.push('/new-share')}
          style={styles.action}
        />
        <Button icon={Plus} label={t('pt.upload')} onPress={() => router.navigate('/upload')} style={styles.action} />
      </View>
      {waiting > 0 ? (
        <Notice icon={Clock} status="pendingReview">
          {waiting === 1 ? t('ov.noteReview') : t('ov.todoReview', { n: waiting })}
        </Notice>
      ) : null}
      {isNew ? (
        <NewUser />
      ) : (
        <>
          <BloodPressureCard summary={summary} />
          <FollowUpCard followUp={summary.followUp} />
          <MedicinesCard summary={summary} entries={entries} />
          <RiskPoints summary={summary} />
          <LatestRecords entries={entries} />
          <HealthTrends summary={summary} />
          <AppText variant="caption" color={colors.slate}>
            {t('ov.disclaimer')}
          </AppText>
        </>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  sub: { marginTop: -spacing.sm },
  actions: { flexDirection: 'row', gap: spacing.sm },
  action: { flex: 1 },
});
