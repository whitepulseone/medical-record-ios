import { useQuery } from '@tanstack/react-query';
import { Clock } from 'lucide-react-native';

import { AppText } from '@/components/app-text';
import { ErrorState, LoadingState } from '@/components/message-state';
import { Notice } from '@/components/notice';
import { HealthSummaryCards } from '@/components/overview/health-summary-cards';
import { NewUser } from '@/components/overview/new-user';
import { RecordList } from '@/components/record-list';
import { Screen } from '@/components/screen';
import { SectionHeader } from '@/components/section-header';
import { repository } from '@/data/repository';
import type { Entry, HealthSummary } from '@/data/types';
import { useT } from '@/state/settings';
import { openWholeTimeline } from '@/state/timeline-filter';
import { colors } from '@/theme';
import { openRecord } from '@/utils/open-record';

const REPORTS_SHOWN = 3;

export default function OverviewScreen() {
  const { t } = useT();
  const timeline = useQuery({ queryKey: ['timeline'], queryFn: repository.getTimeline });
  const summary = useQuery({ queryKey: ['health-summary'], queryFn: repository.getHealthSummary });

  const retry = () => {
    if (timeline.isError) timeline.refetch();
    if (summary.isError) summary.refetch();
  };

  const content = () => {
    if (timeline.data && summary.data) return <Overview entries={timeline.data} summary={summary.data} />;
    if (timeline.isError || summary.isError) return <ErrorState error={timeline.error ?? summary.error} onRetry={retry} />;
    return <LoadingState />;
  };

  return <Screen title={t('nav.overview')}>{content()}</Screen>;
}

function Overview({ entries, summary }: { entries: Entry[]; summary: HealthSummary }) {
  const { t } = useT();
  const waiting = entries.filter((entry) => entry.status === 'pendingReview').length;
  const reports = entries.filter((entry) => entry.type !== 'visit').slice(0, REPORTS_SHOWN);
  return (
    <>
      {waiting > 0 ? (
        <Notice icon={Clock} status="pendingReview">
          {waiting === 1 ? t('ov.noteReview') : t('ov.todoReview', { n: waiting })}
        </Notice>
      ) : null}
      <HealthSummaryCards summary={summary} />
      {entries.length === 0 ? <NewUser /> : null}
      {reports.length > 0 ? (
        <>
          <SectionHeader
            title={t('ov.latestReports')}
            action={{ label: t('common.viewAll'), onPress: openWholeTimeline }}
          />
          <RecordList entries={reports} onPressEntry={openRecord} />
        </>
      ) : null}
      {entries.length > 0 ? (
        <AppText variant="caption" color={colors.slate}>
          {t('ov.disclaimer')}
        </AppText>
      ) : null}
    </>
  );
}
