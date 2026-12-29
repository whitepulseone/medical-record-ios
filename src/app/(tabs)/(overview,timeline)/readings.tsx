import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { FilterChips } from '@/components/filter-chips';
import { ListGroup } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { repository } from '@/data/repository';
import type { HomeReading, NewReading, ReadingCode } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { toDay } from '@/utils/dates';
import { confirmAction, confirmDestructive } from '@/utils/dialogs';
import { readingRanges } from '@/utils/health';

const codes: ReadingCode[] = ['bp', 'hr', 'weight', 'fbs'];
const names: Record<ReadingCode, TextKey> = {
  bp: 'reading.bp',
  hr: 'reading.hr',
  weight: 'reading.weight',
  fbs: 'reading.fbs',
};

const readingText = ({ code, value, value2 }: Pick<HomeReading, 'code' | 'value' | 'value2'>) =>
  `${code === 'bp' ? `${value}/${value2}` : value} ${readingRanges[code].unit}`;

/** Add a measurement taken at home, or delete one entered by mistake. Clinics see them as patient-entered. */
export default function ReadingsScreen() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const readings = useQuery({ queryKey: ['home-readings'], queryFn: repository.getHomeReadings });
  const refresh = () =>
    Promise.all(
      [['home-readings'], ['health-summary'], ['trends']].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
    );
  return (
    <SubPage aboveTabBar>
      <AppText variant="largeTitle" accessibilityRole="header">
        {t('ov.addReading')}
      </AppText>
      <ReadingForm onSaved={refresh} />
      {readings.isPending ? <LoadingState rows={2} /> : null}
      {readings.isError ? <ErrorState error={readings.error} onRetry={() => readings.refetch()} /> : null}
      {readings.data ? <ReadingList readings={readings.data} onChanged={refresh} /> : null}
    </SubPage>
  );
}

function ReadingForm({ onSaved }: { onSaved: () => Promise<unknown> }) {
  const { t, date } = useT();
  const today = toDay(new Date());
  const [code, setCode] = useState<ReadingCode>('bp');
  const [value, setValue] = useState('');
  const [value2, setValue2] = useState('');
  const [takenAt, setTakenAt] = useState(today);
  const [problem, setProblem] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: repository.addReading,
    onSuccess: () => {
      setValue('');
      setValue2('');
      showToast(t('reading.saved'));
      return onSaved();
    },
    onError: () => setProblem(t('common.error')),
  });
  const range = readingRanges[code];
  const number = (text: string) => Number(text.replace(',', '.'));

  const check = (): NewReading | null => {
    const first = number(value);
    if (!(first >= range.min && first <= range.max)) {
      setProblem(t('reading.range', { min: range.min, max: range.max }));
      return null;
    }
    if (code !== 'bp') return { code, value: first, takenAt };
    const second = number(value2);
    if (!(second >= range.min2! && second <= range.max2!)) {
      setProblem(t('reading.range', { min: range.min2!, max: range.max2! }));
      return null;
    }
    if (second >= first) {
      setProblem(t('reading.bpOrder'));
      return null;
    }
    return { code, value: first, value2: second, takenAt };
  };

  const submit = () => {
    setProblem(null);
    const reading = check();
    if (!reading) return;
    confirmAction({
      title: t('reading.confirmTitle'),
      message: t('reading.confirm', {
        what: t(names[code]),
        value: readingText(reading),
        date: takenAt === today ? t('time.now') : date(takenAt),
      }),
      cancel: t('common.cancel'),
      confirm: t('reading.confirmSave'),
      onConfirm: () => save.mutate(reading),
    });
  };

  return (
    <AppCard style={styles.form}>
      <AppText variant="label">{t('reading.type')}</AppText>
      <FilterChips
        value={code}
        onChange={(next) => {
          setCode(next);
          setProblem(null);
        }}
        options={codes.map((option) => ({ value: option, label: t(names[option]) }))}
      />
      {code === 'bp' ? (
        <View style={styles.pair}>
          <View style={styles.half}>
            <TextField label={t('reading.systolic')} value={value} onChangeText={setValue} keyboardType="number-pad" placeholder="120" />
          </View>
          <View style={styles.half}>
            <TextField label={t('reading.diastolic')} value={value2} onChangeText={setValue2} keyboardType="number-pad" placeholder="80" />
          </View>
        </View>
      ) : (
        <TextField
          label={`${t(names[code])} (${range.unit})`}
          value={value}
          onChangeText={setValue}
          keyboardType="decimal-pad"
        />
      )}
      {code === 'bp' ? (
        <AppText variant="caption" lang="en" color={colors.slate}>
          {range.unit}
        </AppText>
      ) : null}
      <DateField label={t('reading.date')} value={takenAt} max={today} onChange={setTakenAt} />
      {problem ? (
        <AppText variant="label" color={colors.dangerText} accessibilityRole="alert">
          {problem}
        </AppText>
      ) : null}
      <Button
        label={t('reading.save')}
        onPress={submit}
        loading={save.isPending}
        disabled={!value || (code === 'bp' && !value2)}
      />
      <AppText variant="caption" color={colors.slate}>
        {t('ov.homeReadingNote')}
      </AppText>
    </AppCard>
  );
}

function ReadingList({ readings, onChanged }: { readings: HomeReading[]; onChanged: () => Promise<unknown> }) {
  const { t, date } = useT();
  const remove = useMutation({
    mutationFn: repository.removeReading,
    onError: () => showToast(t('common.error')),
    onSettled: onChanged,
  });
  const ask = (reading: HomeReading) =>
    confirmDestructive({
      title: t('reading.removeAsk'),
      message: t('reading.removeDesc', { what: t(names[reading.code]), value: readingText(reading), date: date(reading.takenAt) }),
      cancel: t('common.cancel'),
      confirm: t('reading.remove'),
      onConfirm: () => remove.mutate(reading.id),
    });
  if (readings.length === 0) return <AppText color={colors.slate}>{t('reading.none')}</AppText>;
  return (
    <ListGroup title={t('ov.homeReadingsCount', { n: readings.length })}>
      {readings.map((reading) => (
        <View key={reading.id} style={styles.row}>
          <View accessible style={styles.rowText}>
            <AppText variant="bodyStrong" lang="en">
              {readingText(reading)}
            </AppText>
            <AppText variant="label" color={colors.slate}>
              {`${t(names[reading.code])} · ${date(reading.takenAt)}`}
            </AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t('reading.remove')}: ${readingText(reading)}, ${date(reading.takenAt)}`}
            onPress={() => ask(reading)}
            style={styles.delete}>
            <Trash2 size={20} color={colors.danger} />
          </Pressable>
        </View>
      ))}
    </ListGroup>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
  pair: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  row: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.xs,
    backgroundColor: colors.white,
  },
  rowText: { flex: 1, gap: 2, paddingVertical: spacing.sm },
  delete: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
