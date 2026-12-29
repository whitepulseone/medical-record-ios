import { StyleSheet, View } from 'react-native';

import { useT } from '@/state/settings';
import { levelColors, radius, spacing } from '@/theme';
import type { Level } from '@/utils/health';

import { AppText } from './app-text';

/** "Normal", "Slightly high", "High", "Low" or "No data", in the matching colour. */
export function LevelChip({ level, label }: { level: Level; label?: string }) {
  const { t } = useT();
  const { background, text, dot } = levelColors[level];
  return (
    <View style={[styles.chip, { backgroundColor: background }]}>
      <View style={[styles.dot, { backgroundColor: dot }]} />
      <AppText variant="caption" color={text}>
        {label ?? t(level === 'noData' ? 'ov.noDataShort' : `ov.${level}`)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  dot: { width: 8, height: 8, borderRadius: radius.full },
});
