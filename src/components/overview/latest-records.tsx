import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { FilterChips } from '@/components/filter-chips';
import { RecordList } from '@/components/record-list';
import { SectionHeader } from '@/components/section-header';
import type { Entry, EntryType } from '@/data/types';
import { useT } from '@/state/settings';
import { openWholeTimeline } from '@/state/timeline-filter';
import { colors, spacing } from '@/theme';
import { openRecord } from '@/utils/open-record';

const SHOWN = 4;

/** The newest records, with a quick filter by kind. */
export function LatestRecords({ entries }: { entries: Entry[] }) {
  const { t } = useT();
  const [filter, setFilter] = useState<EntryType | 'all'>('all');
  const kinds: EntryType[] = ['visit', 'prescription', 'lab', ...(entries.some(({ type }) => type === 'document') ? ['document' as const] : [])];
  const shown = entries.filter(({ type }) => filter === 'all' || type === filter).slice(0, SHOWN);
  return (
    <View style={styles.section}>
      <SectionHeader title={t('ov.latest')} action={{ label: t('common.viewAll'), onPress: openWholeTimeline }} />
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={[{ value: 'all', label: t('common.all') }, ...kinds.map((kind) => ({ value: kind, label: t(`ov.f.${kind}`) }))]}
      />
      {shown.length > 0 ? (
        <RecordList entries={shown} onPressEntry={openRecord} />
      ) : (
        <AppText color={colors.slate}>{t('common.noResults')}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
});
