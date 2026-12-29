import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Pill } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { WeekBars } from '@/components/charts/week-bars';
import { IconTile } from '@/components/icon-tile';
import { LevelChip } from '@/components/level-chip';
import { SectionHeader } from '@/components/section-header';
import { repository } from '@/data/repository';
import type { Entry, HealthSummary } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { openTimeline } from '@/state/timeline-filter';
import { useToday } from '@/state/use-today';
import { colors, spacing } from '@/theme';
import { fromDay, lastDays, toDay } from '@/utils/dates';
import { openRecord } from '@/utils/open-record';

/** Each group is capped on its own, so a new prescription is never pushed off by old medicines. */
const SHOWN_CHECKED = 3;
const SHOWN_WAITING = 2;
const SIX_MONTHS_MS = 182 * 24 * 60 * 60 * 1000;

/**
 * Medicines a doctor checked, then recent prescription photos still waiting for one, so a missing
 * medicine is never silent. The first checked one can be ticked as taken today.
 */
export function MedicinesCard({ summary, entries }: { summary: HealthSummary; entries: Entry[] }) {
  const { t, date } = useT();
  // Read once, so the list doesn't change while it is on screen.
  const [recent] = useState(() => new Date(Date.now() - SIX_MONTHS_MS).toISOString().slice(0, 10));
  const waiting = entries.filter(
    ({ type, status, clinicalDate }) =>
      type === 'prescription' && status === 'pendingReview' && (!clinicalDate || clinicalDate >= recent),
  );
  const hidden =
    Math.max(summary.medicines.length - SHOWN_CHECKED, 0) + Math.max(waiting.length - SHOWN_WAITING, 0);
  const rows = [
    ...summary.medicines.slice(0, SHOWN_CHECKED).map((medicine, i) => ({
      key: medicine.id,
      name: `${medicine.name} ${medicine.strength}`.trim(),
      detail: medicine.frequency,
      // The key is "<prescription id>:<line>", and the prescription is the record.
      recordId: medicine.id.split(':')[0],
      checked: true,
      first: i === 0,
    })),
    ...waiting.slice(0, SHOWN_WAITING).map((entry) => ({
      key: entry.id,
      name: t('ov.rxPhoto'),
      detail: `${entry.clinicalDate ? date(entry.clinicalDate) : t('record.noDate')} · ${t('ov.rxWaiting')}`,
      recordId: entry.id,
      checked: false,
      first: false,
    })),
  ];

  return (
    <AppCard style={styles.card}>
      <SectionHeader title={t('ov.medicines')} action={{ label: t('common.viewAll'), onPress: () => openTimeline('prescription') }} />
      {rows.length === 0 ? <AppText color={colors.slate}>{t('ov.noMeds')}</AppText> : null}
      {rows.map((row) => (
        <View key={row.key} style={styles.row}>
          <Pressable
            accessibilityRole="button"
            onPress={() => openRecord({ id: row.recordId })}
            style={({ pressed }) => [styles.medicine, pressed && styles.pressed]}>
            <IconTile icon={Pill} tone={row.checked ? 'teal' : 'amber'} size={36} />
            <View style={styles.text}>
              <AppText variant="bodyStrong" lang={row.checked ? 'en' : undefined}>
                {row.name}
              </AppText>
              {row.detail ? (
                <AppText variant="label" color={colors.slate}>
                  {row.detail}
                </AppText>
              ) : null}
              {row.checked ? null : <LevelChip level="borderline" label={t('ov.tag.unverified')} />}
            </View>
          </Pressable>
          {row.first && summary.adherence ? <Adherence adherence={summary.adherence} /> : null}
        </View>
      ))}
      {hidden > 0 ? (
        <Pressable accessibilityRole="button" onPress={() => openTimeline('prescription')} style={styles.more}>
          <AppText variant="label" color={colors.tealDark}>
            {t('ov.moreMeds', { n: hidden })}
          </AppText>
        </Pressable>
      ) : null}
    </AppCard>
  );
}

function Adherence({ adherence: { medicineKey, takenDates } }: { adherence: NonNullable<HealthSummary['adherence']> }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  // `today` moves on at midnight and when the app comes back, so yesterday's tick never shows as today's.
  const today = useToday();
  const days = lastDays(7, fromDay(today)).map((day) => takenDates.includes(day));
  const takenToday = days[days.length - 1];
  const count = days.filter(Boolean).length;
  const toggle = useMutation({
    // Decided at the moment of the tap, for the date the server will record.
    mutationFn: () => repository.setMedicineTaken(medicineKey, !takenDates.includes(toDay(new Date()))),
    onError: () => showToast(t('common.error')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['health-summary'] }),
  });
  return (
    <View style={styles.adherence}>
      <WeekBars days={days} label={t('ov.adherence', { n: count })} />
      <AppText variant="caption" color={colors.slate} style={styles.count}>
        {t('ov.adherenceShort', { n: count })}
      </AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ checked: takenToday, busy: toggle.isPending }}
        disabled={toggle.isPending}
        onPress={() => toggle.mutate()}
        style={styles.tick}>
        <AppText variant="label" color={colors.teal}>
          {takenToday ? t('ov.takenToday') : t('ov.markTaken')}
        </AppText>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  row: { gap: spacing.sm },
  medicine: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, minHeight: 44 },
  pressed: { opacity: 0.6 },
  text: { flex: 1, gap: 2 },
  adherence: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingLeft: 48 },
  count: { flex: 1 },
  tick: { minHeight: 44, justifyContent: 'center' },
  more: { minHeight: 44, justifyContent: 'center' },
});
