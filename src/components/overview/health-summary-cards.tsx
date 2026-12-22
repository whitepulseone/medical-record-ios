import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { MedicineRow } from '@/components/medicine-row';
import type { HealthSummary, Medicine, Readings } from '@/data/types';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

/** Next visit, latest readings and current medicines. Anything the clinic hasn't recorded is left out. */
export function HealthSummaryCards({ summary: { followUp, readings, medicines } }: { summary: HealthSummary }) {
  return (
    <>
      {followUp ? <FollowUpCard followUp={followUp} /> : null}
      {readings ? <ReadingsCard readings={readings} /> : null}
      {medicines.length > 0 ? <MedicinesCard medicines={medicines} /> : null}
    </>
  );
}

function FollowUpCard({ followUp }: { followUp: NonNullable<HealthSummary['followUp']> }) {
  const { t, date } = useT();
  return (
    <AppCard accessible style={styles.lines}>
      <AppText variant="headline">{`${t('ov.followUp')} · ${followUp.reason}`}</AppText>
      <AppText variant="label" color={colors.slate}>
        {`${followUp.clinic.name} · ${date(followUp.date)}`}
      </AppText>
    </AppCard>
  );
}

function ReadingsCard({ readings }: { readings: Readings }) {
  const { t, date } = useT();
  const { systolic, diastolic, pulse, weightKg } = readings;
  return (
    <AppCard style={styles.readings}>
      <View accessible style={styles.header}>
        <AppText variant="label" color={colors.slate} style={styles.fill}>
          {t('ov.latestReadings')}
        </AppText>
        <AppText variant="caption" color={colors.slate}>
          {date(readings.date)}
        </AppText>
      </View>
      <View style={styles.values}>
        <Reading label={t('ov.bp')} value={`${systolic}/${diastolic}`} unit="mmHg" />
        {pulse ? <Reading label={t('ov.pulse')} value={String(pulse)} unit="bpm" /> : null}
        {weightKg ? <Reading label={t('ov.weight')} value={String(weightKg)} unit="kg" /> : null}
      </View>
    </AppCard>
  );
}

function Reading({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View accessible accessibilityLabel={`${label} ${value} ${unit}`} style={styles.reading}>
      <AppText variant="title" lang="en">
        {value}
      </AppText>
      <AppText variant="caption" lang="en" color={colors.slate}>
        {unit}
      </AppText>
      <AppText variant="caption" color={colors.slate}>
        {label}
      </AppText>
    </View>
  );
}

function MedicinesCard({ medicines }: { medicines: Medicine[] }) {
  const { t } = useT();
  return (
    <AppCard style={styles.medicines}>
      {medicines.map((medicine) => (
        <MedicineRow
          key={medicine.id}
          medicine={medicine}
          detail={`${t('ov.currentMedicine')} · ${medicine.frequency}`}
          status="active"
        />
      ))}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  lines: { gap: spacing.xs },
  readings: { gap: spacing.sm },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  // Wraps, so large text sizes stay readable.
  values: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  reading: { flexGrow: 1, flexBasis: 88 },
  medicines: { gap: spacing.md },
});
