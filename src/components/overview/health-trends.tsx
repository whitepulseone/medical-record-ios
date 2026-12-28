import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { LineChart, type ChartSeries } from '@/components/charts/line-chart';
import { FilterChips } from '@/components/filter-chips';
import { LevelChip } from '@/components/level-chip';
import { ErrorState, LoadingState } from '@/components/message-state';
import { goodWhenHigher, labTests, overviewCodes } from '@/data/lab-tests';
import { repository } from '@/data/repository';
import type { ChartRange, HealthSummary, Trends } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { chartColors, colors, spacing } from '@/theme';
import { chartRanges, heartRateLevel, level, type Level } from '@/utils/health';

interface Trend {
  key: string;
  title: string;
  /** Lab test names come from the server in English. */
  titleLang?: 'en';
  unit: string;
  digits: number;
  series: ChartSeries[];
  band?: { from: number; to: number };
  level: Level;
  source: TextKey;
  goodWhenDown: boolean;
}

/** Cholesterol, HbA1c, weight, heart rate and any other lab test, over a chosen time range. */
export function HealthTrends({ summary }: { summary: HealthSummary }) {
  const { t } = useT();
  const [range, setRange] = useState<ChartRange>('6m');
  const trends = useQuery({
    queryKey: ['trends', range],
    queryFn: () => repository.getTrends(range),
    placeholderData: keepPreviousData,
  });
  const rangeLabel = (option: ChartRange) =>
    option === 'all'
      ? t('ov.allTime')
      : option === '1m'
        ? t('ov.lastMonth')
        : t('ov.months', { n: option === '1y' ? 12 : Number(option.slice(0, -1)) });

  return (
    <View style={styles.section}>
      <View style={styles.heading}>
        <AppText variant="headline" accessibilityRole="header">
          {t('ov.trends')}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {t('ov.trendsDesc')}
        </AppText>
      </View>
      <FilterChips value={range} onChange={setRange} options={chartRanges.map((option) => ({ value: option, label: rangeLabel(option) }))} />
      {trends.data ? (
        buildTrends(trends.data, summary, t).map((trend) => <TrendCard key={trend.key} trend={trend} />)
      ) : trends.isError ? (
        <ErrorState error={trends.error} onRetry={() => trends.refetch()} />
      ) : (
        <LoadingState rows={2} />
      )}
    </View>
  );
}

function buildTrends({ points, reference }: Trends, { latest }: HealthSummary, t: (key: TextKey) => string): Trend[] {
  const line = (code: string) => points[code] ?? [];
  const value = (code: string) => latest[code]?.value;
  const ldl = value('ldl');
  const hba1c = value('hba1c');
  const bmi = value('bmi');
  const trends: Trend[] = [
    {
      key: 'cholesterol',
      title: t('ov.cholesterol'),
      unit: 'mg/dL',
      digits: 0,
      source: 'ov.src.lab',
      goodWhenDown: true,
      level: ldl === undefined ? 'noData' : level(ldl, 100, 160),
      series: [
        { name: 'LDL', color: chartColors.line, points: line('ldl') },
        { name: t('ov.total'), color: chartColors.second, points: line('total_chol') },
      ],
    },
    {
      key: 'hba1c',
      title: t('ov.sugar'),
      unit: '%',
      digits: 1,
      source: 'ov.src.lab',
      goodWhenDown: true,
      band: { from: 4, to: 5.6 },
      level: hba1c === undefined ? 'noData' : level(hba1c, 5.7, 6.5),
      series: [{ name: 'HbA1c', color: chartColors.line, points: line('hba1c') }],
    },
    {
      key: 'weight',
      title: t('ov.weight'),
      unit: 'kg',
      digits: 1,
      source: 'ov.src.home',
      goodWhenDown: true,
      level: bmi === undefined ? 'noData' : level(bmi, 25, 30),
      series: [{ name: t('ov.weight'), color: chartColors.line, points: line('weight') }],
    },
    {
      key: 'hr',
      title: t('ov.hr'),
      unit: 'bpm',
      digits: 0,
      source: 'ov.src.home',
      goodWhenDown: true,
      band: { from: 60, to: 80 },
      level: heartRateLevel(value('hr')),
      series: [{ name: t('ov.hr'), color: chartColors.line, points: line('hr') }],
    },
  ];
  for (const [code, list] of Object.entries(points)) {
    if (overviewCodes.has(code) || !list?.length) continue;
    const test = labTests[code];
    const ref = reference[code];
    const last = list[list.length - 1].value;
    const outside = ref && ((ref.max !== undefined && last > ref.max) || (ref.min !== undefined && last < ref.min));
    trends.push({
      key: code,
      title: test?.label ?? code,
      titleLang: 'en',
      unit: test?.unit ?? '',
      digits: list.some(({ value: v }) => !Number.isInteger(v)) ? 1 : 0,
      source: list.some(({ verified }) => verified) ? 'ov.src.lab' : 'ov.src.report',
      goodWhenDown: !goodWhenHigher.has(code),
      band: ref?.min !== undefined && ref.max !== undefined ? { from: ref.min, to: ref.max } : undefined,
      level: outside ? 'borderline' : 'inRange',
      series: [{ name: test?.label ?? code, color: chartColors.line, points: list }],
    });
  }
  return trends;
}

const signed = (n: number, digits: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(digits)}`;

function TrendCard({ trend }: { trend: Trend }) {
  const { t, date } = useT();
  const main = trend.series[0].points;
  const now = main[main.length - 1];
  const previous = main[main.length - 2];
  const change = now && previous ? now.value - previous.value : null;
  const good = change === null || change === 0 ? null : trend.goodWhenDown ? change < 0 : change > 0;
  const count = trend.series.reduce((n, { points }) => n + points.length, 0);
  const format = (v: number) => v.toFixed(trend.digits);
  return (
    <AppCard style={styles.card}>
      <View style={styles.top}>
        <AppText variant="headline" lang={trend.titleLang} style={styles.title}>
          {trend.title}
        </AppText>
        {/* A card with nothing in the chosen range says so, whatever older values exist. One with values
            but nothing to judge them by, such as weight without a BMI, shows no chip. */}
        {!now ? <LevelChip level="noData" /> : trend.level !== 'noData' ? <LevelChip level={trend.level} /> : null}
      </View>
      {now ? (
        <>
          <View accessible style={styles.value}>
            <AppText variant="display" lang="en">
              {format(now.value)}
            </AppText>
            <AppText variant="label" lang="en" color={colors.slate}>
              {trend.series.length > 1 ? `${trend.unit} ${trend.series[0].name}` : trend.unit}
            </AppText>
          </View>
          <AppText variant="label" color={good === null ? colors.slate : good ? colors.teal : colors.danger}>
            {change === null
              ? t('ov.noPrev')
              : change === 0
                ? t('ov.noChange')
                : t('ov.deltaPrev', { v: `${signed(change, trend.digits)} ${trend.unit}` })}
          </AppText>
          <LineChart
            series={trend.series}
            band={trend.band}
            height={170}
            format={format}
            dateLabel={(day) => date(day, { month: 'short', year: 'numeric' })}
            accessibilityLabel={`${trend.title}: ${main.map(({ value: v }) => format(v)).join(', ')} ${trend.unit}`}
          />
          <View style={styles.foot}>
            <AppText variant="caption" color={colors.slate} style={styles.title}>
              {t('ov.readings', { n: count, source: t(trend.source) })}
            </AppText>
            {trend.series.length > 1
              ? trend.series.map(({ name, color }) => (
                  <View key={name} style={styles.key}>
                    <View style={[styles.dot, { backgroundColor: color }]} />
                    <AppText variant="caption" color={colors.slate}>
                      {name}
                    </AppText>
                  </View>
                ))
              : null}
          </View>
        </>
      ) : (
        <AppText color={colors.slate}>{t('ov.noData')}</AppText>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  heading: { gap: 2 },
  card: { gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  title: { flex: 1 },
  value: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  foot: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.sm },
  key: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  dot: { width: 8, height: 8, borderRadius: 4 },
});
