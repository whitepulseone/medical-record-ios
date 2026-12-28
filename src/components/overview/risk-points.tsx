import { ScrollView, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { RangeBar } from '@/components/charts/range-bar';
import { LevelChip } from '@/components/level-chip';
import type { HealthSummary } from '@/data/types';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { riskPoints } from '@/utils/health';

/** Cholesterol, blood sugar and BMI against healthy targets, as cards that scroll sideways. */
export function RiskPoints({ summary }: { summary: HealthSummary }) {
  const { t, date } = useT();
  const points = riskPoints(summary);
  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="headline" accessibilityRole="header">
          {t('ov.risk')}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {t('ov.riskDesc')}
        </AppText>
      </View>
      {points.length === 0 ? (
        <AppCard>
          <AppText color={colors.slate}>{t('ov.noData')}</AppText>
        </AppCard>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.scroll} contentContainerStyle={styles.row}>
          {points.map((point) => (
            <AppCard key={point.code} style={styles.card}>
              <View accessible style={styles.top}>
                <AppText variant="label" color={colors.slate} style={styles.title}>
                  {t(point.title)}
                </AppText>
                <LevelChip level={point.level} />
              </View>
              <View style={styles.value}>
                <AppText variant="display" lang="en">
                  {String(point.value)}
                </AppText>
                <AppText variant="label" lang="en" color={colors.slate}>
                  {point.unit}
                </AppText>
              </View>
              <RangeBar value={point.value} min={point.min} max={point.max} target={point.target} high={point.high} />
              <View style={styles.foot}>
                <AppText variant="caption" color={colors.slate}>
                  {t('ov.targetUnder', { v: point.target })}
                </AppText>
                <AppText variant="caption" color={colors.slate}>
                  {date(point.date)}
                </AppText>
              </View>
              <AppText variant="caption" color={colors.slate}>
                {t(point.meaning)}
              </AppText>
            </AppCard>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  heading: { gap: 2 },
  // Runs to the edges of the screen, like the filter chips.
  scroll: { marginHorizontal: -spacing.lg },
  row: { gap: spacing.md, paddingHorizontal: spacing.lg },
  card: { width: 270, gap: spacing.md },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { flex: 1 },
  value: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  foot: { flexDirection: 'row', justifyContent: 'space-between' },
});
