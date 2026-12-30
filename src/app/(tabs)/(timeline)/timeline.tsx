import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { FileText, SearchX } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { FilterChips } from '@/components/filter-chips';
import { ErrorState, LoadingState, MessageState } from '@/components/message-state';
import { RecordList } from '@/components/record-list';
import { Screen } from '@/components/screen';
import { SearchField } from '@/components/search-field';
import { repository } from '@/data/repository';
import type { Entry } from '@/data/types';
import { useT } from '@/state/settings';
import { clearTimelineFilter, useTimelineFilter, type RecordFilter } from '@/state/timeline-filter';
import { colors, spacing } from '@/theme';
import { groupByMonth, matchesSearch } from '@/utils/entries';
import { openRecord } from '@/utils/open-record';

export default function TimelineScreen() {
  const { t } = useT();
  const { query, filter } = useTimelineFilter();
  const timeline = useQuery({ queryKey: ['timeline'], queryFn: repository.getTimeline });
  const filters: { value: RecordFilter; label: string }[] = [
    { value: 'all', label: t('common.all') },
    { value: 'visit', label: t('ov.f.visit') },
    { value: 'prescription', label: t('ov.f.prescription') },
    { value: 'lab', label: t('ov.f.lab') },
    { value: 'document', label: t('ov.f.document') },
    { value: 'upload', label: t('export.upload') },
  ];
  return (
    <Screen title={t('nav.timeline')}>
      <SearchField
        value={query}
        onChangeText={(text) => useTimelineFilter.setState({ query: text })}
        placeholder={t('tl.searchPh')}
      />
      <FilterChips
        options={filters}
        value={filter}
        onChange={(value) => useTimelineFilter.setState({ filter: value })}
      />
      {timeline.isPending ? <LoadingState /> : null}
      {timeline.isError ? <ErrorState error={timeline.error} onRetry={() => timeline.refetch()} /> : null}
      {timeline.data ? <Records entries={timeline.data} /> : null}
    </Screen>
  );
}

function Records({ entries }: { entries: Entry[] }) {
  const { t, date } = useT();
  const { query, filter } = useTimelineFilter();

  if (entries.length === 0) {
    return (
      <AppCard padded={false}>
        <MessageState
          icon={FileText}
          title={t('tl.empty')}
          message={t('tl.emptyDesc')}
          action={{ label: t('pt.upload'), onPress: () => router.navigate('/upload') }}
        />
      </AppCard>
    );
  }

  const found = entries.filter((entry) => {
    const inFilter = filter === 'all' || (filter === 'upload' ? entry.uploadedAt : entry.type === filter);
    return inFilter && matchesSearch(entry, query.trim(), t);
  });

  if (found.length === 0) {
    return (
      <MessageState
        icon={SearchX}
        tone="neutral"
        title={t('common.noResults')}
        action={{ label: t('tl.showAll'), onPress: clearTimelineFilter }}
      />
    );
  }

  return groupByMonth(found).map(({ month, records }) => (
    <View key={month} style={styles.month}>
      <AppText variant="label" color={colors.slate} accessibilityRole="header" style={styles.heading}>
        {month ? date(`${month}-01`, { month: 'long', year: 'numeric' }) : t('record.noDate')}
      </AppText>
      <RecordList
        entries={records}
        onPressEntry={openRecord}
        onPreview={({ id, file }) => file && router.push({ pathname: '/file/[id]', params: { id: file.documentId, name: id } })}
      />
    </View>
  ));
}

const styles = StyleSheet.create({
  month: { gap: spacing.sm },
  heading: { textTransform: 'uppercase' },
});
