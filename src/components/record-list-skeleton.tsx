import { StyleSheet, View } from 'react-native';

import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';

import { AppCard } from './app-card';

/** Grey placeholder rows in the shape of `RecordList`, shown while records load. */
export function RecordListSkeleton({ rows = 3 }: { rows?: number }) {
  const { t } = useT();
  return (
    <AppCard padded={false} accessible accessibilityRole="progressbar" accessibilityLabel={t('common.loading')}>
      {Array.from({ length: rows }, (_, i) => (
        <View key={i} style={[styles.row, i > 0 && styles.divider]}>
          <View style={styles.icon} />
          <View style={styles.lines}>
            <View style={[styles.line, styles.title]} />
            <View style={[styles.line, styles.subtitle]} />
          </View>
          <View style={styles.badge} />
        </View>
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  icon: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#dbe8ea' },
  lines: { flex: 1, gap: spacing.sm },
  line: { borderRadius: 6 },
  title: { width: '70%', height: 14, backgroundColor: '#cfe0e2' },
  subtitle: { width: '50%', height: 12, backgroundColor: '#dbe8ea' },
  badge: { width: 56, height: 22, borderRadius: radius.full, backgroundColor: '#dbe8ea' },
});
