import { router } from 'expo-router';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LineChart } from '@/components/charts/line-chart';
import { LevelChip } from '@/components/level-chip';
import type { HealthSummary } from '@/data/types';
import { useT } from '@/state/settings';
import { chartColors, colors, radius, spacing } from '@/theme';
import { bloodPressureSince, overall } from '@/utils/health';

/** How things are going, and blood pressure since treatment started, with a way to add a home reading. */
export function BloodPressureCard({ summary }: { summary: HealthSummary }) {
  const { t, date } = useT();
  const pressure = bloodPressureSince(summary);
  const status = overall(summary);
  const short = (day: string) => date(day, { day: 'numeric', month: 'short' });
  const medicine = summary.medicines[0]?.name;
  const { followUp } = summary;

  return (
    <AppCard style={styles.card}>
      <LevelChip level={status.level} label={t(status.text)} />
      <View style={styles.heading}>
        <AppText variant="title" accessibilityRole="header">
          {pressure?.improving ? t('ov.bpHeadline') : t('ov.bp')}
        </AppText>
        {medicine && followUp ? (
          <AppText color={colors.slate}>{t('ov.bpText', { med: medicine, date: short(followUp.date) })}</AppText>
        ) : null}
      </View>
      {pressure ? (
        <>
          <View accessible style={styles.now}>
            <AppText variant="display" lang="en">{`${pressure.now.systolic}/${pressure.now.diastolic}`}</AppText>
            <AppText variant="label" lang="en" color={colors.slate}>
              mmHg
            </AppText>
          </View>
          {pressure.since.length > 1 ? <Change pressure={pressure} short={short} /> : null}
          <LineChart
            series={[
              {
                name: t('ov.systolic'),
                color: chartColors.strong,
                points: pressure.since.map(({ date: day, systolic }) => ({ date: day, value: systolic })),
              },
            ]}
            band={{ from: 100, to: 130 }}
            domain={[
              Math.min(115, ...pressure.since.map(({ systolic }) => systolic - 5)),
              Math.max(160, ...pressure.since.map(({ systolic }) => systolic + 5)),
            ]}
            dateLabel={short}
            lastLabel={`${pressure.now.systolic}/${pressure.now.diastolic}`}
            accessibilityLabel={t('ov.bpChartLabel', {
              from: `${pressure.start.systolic}/${pressure.start.diastolic}`,
              to: `${pressure.now.systolic}/${pressure.now.diastolic}`,
            })}
          />
          <View style={styles.legend}>
            <View style={styles.key}>
              <View style={styles.line} />
              <AppText variant="caption" color={colors.slate}>
                {t('ov.systolicReadings')}
              </AppText>
            </View>
            <View style={styles.key}>
              <View style={styles.band} />
              <AppText variant="caption" color={colors.slate}>
                {t('ov.targetUnder', { v: 130 })}
              </AppText>
            </View>
          </View>
        </>
      ) : (
        <AppText color={colors.slate}>{t('ov.noData')}</AppText>
      )}
      <Button variant="secondary" icon={Plus} label={t('ov.addReading')} onPress={() => router.push('/readings')} />
    </AppCard>
  );
}

function Change({
  pressure: { improving, start, now },
  short,
}: {
  pressure: NonNullable<ReturnType<typeof bloodPressureSince>>;
  short: (day: string) => string;
}) {
  const { t } = useT();
  const Arrow = improving ? ArrowDown : ArrowUp;
  const color = improving ? colors.teal : colors.danger;
  const change = `${Math.abs(start.systolic - now.systolic)}/${Math.abs(start.diastolic - now.diastolic)}`;
  return (
    <View style={styles.key}>
      <Arrow size={16} color={color} />
      <AppText variant="label" color={color}>
        {t('ov.since', { v: change, date: short(start.date) })}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  heading: { gap: spacing.xs },
  now: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.xs },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.lg, rowGap: spacing.xs },
  key: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  line: { width: 16, height: 2, borderRadius: radius.full, backgroundColor: chartColors.strong },
  band: { width: 14, height: 10, borderRadius: 2, backgroundColor: chartColors.band },
});
