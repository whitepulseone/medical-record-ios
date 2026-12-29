import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { FilterChips } from '@/components/filter-chips';
import { LevelChip } from '@/components/level-chip';
import { ErrorState, LoadingState } from '@/components/message-state';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { ApiError } from '@/data/errors';
import { repository } from '@/data/repository';
import type { Appointment, Clinic } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { toDay } from '@/utils/dates';
import { confirmDestructive } from '@/utils/dialogs';

const appointmentsKey = ['appointments'];

/** Booked and requested appointments, and a request for a new one. The clinic chooses the time. */
export default function AppointmentsScreen() {
  const { t } = useT();
  const appointments = useQuery({ queryKey: appointmentsKey, queryFn: repository.getAppointments });
  const clinics = useQuery({ queryKey: ['clinics'], queryFn: repository.getClinics });
  return (
    <SubPage aboveTabBar>
      {appointments.isPending ? <LoadingState rows={2} /> : null}
      {appointments.isError ? <ErrorState error={appointments.error} onRetry={() => appointments.refetch()} /> : null}
      {appointments.data?.length === 0 ? <AppText color={colors.slate}>{t('appt.none')}</AppText> : null}
      {appointments.data?.map((appointment) => <AppointmentCard key={appointment.id} appointment={appointment} />)}
      {clinics.data?.length ? <RequestForm clinics={clinics.data} /> : null}
    </SubPage>
  );
}

function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const { t, date, time } = useT();
  const queryClient = useQueryClient();
  const cancel = useMutation({
    mutationFn: repository.cancelAppointment,
    onError: () => showToast(t('common.error')),
    // Overview's follow-up card shows the booking too.
    onSettled: () =>
      Promise.all([appointmentsKey, ['health-summary']].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });
  const { start, preferredDate, clinicName, doctor, reason, status } = appointment;
  const when = start
    ? `${date(start, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}, ${time(start)}`
    : t('appt.requestedFor', { date: preferredDate ? date(preferredDate) : '' });
  return (
    <AppCard style={styles.card}>
      <View accessible style={styles.text}>
        <AppText variant="bodyStrong">{when}</AppText>
        <AppText variant="label" lang="en" color={colors.slate}>
          {[clinicName, doctor, reason].filter(Boolean).join(' · ')}
        </AppText>
        <LevelChip level={status === 'booked' ? 'inRange' : 'borderline'} label={t(`appt.status.${status}`)} />
      </View>
      <Button
        variant="quietRed"
        label={t('appt.cancel')}
        loading={cancel.isPending}
        onPress={() =>
          confirmDestructive({
            title: t('appt.cancelTitle'),
            message: when,
            cancel: t('common.back'),
            confirm: t('appt.cancel'),
            onConfirm: () => cancel.mutate(appointment.id),
          })
        }
      />
    </AppCard>
  );
}

function RequestForm({ clinics }: { clinics: Clinic[] }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const today = toDay(new Date());
  const [clinicId, setClinicId] = useState(clinics[0].id);
  const [preferredDate, setPreferredDate] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const request = useMutation({
    mutationFn: repository.requestAppointment,
    onSuccess: () => {
      setReason('');
      setPreferredDate(null);
      showToast(t('appt.sent'));
      return queryClient.invalidateQueries({ queryKey: appointmentsKey });
    },
  });
  // A clinic only takes requests from patients it has registered.
  const refused = request.error instanceof ApiError && request.error.status === 403;
  return (
    <AppCard style={styles.form}>
      <AppText variant="headline" accessibilityRole="header">
        {t('appt.request')}
      </AppText>
      <AppText variant="label">{t('pt.clinic')}</AppText>
      <FilterChips value={clinicId} onChange={setClinicId} options={clinics.map(({ id, name }) => ({ value: id, label: name }))} />
      <DateField label={t('appt.preferredDate')} value={preferredDate} min={today} onChange={setPreferredDate} />
      <TextField label={t('appt.reason')} value={reason} onChangeText={setReason} maxLength={120} />
      {request.isError ? (
        <AppText variant="label" color={colors.dangerText} accessibilityRole="alert">
          {t(refused ? 'appt.notRegistered' : 'common.error')}
        </AppText>
      ) : null}
      <Button
        label={t('appt.requestBtn')}
        onPress={() => preferredDate && request.mutate({ clinicId, preferredDate, reason: reason.trim() })}
        loading={request.isPending}
        disabled={!preferredDate}
      />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  text: { gap: spacing.xs },
  form: { gap: spacing.md },
});
