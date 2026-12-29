import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Stethoscope, UserPlus } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconTile } from '@/components/icon-tile';
import { ErrorState, LoadingState } from '@/components/message-state';
import { repository } from '@/data/repository';
import type { DoctorInvite } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { confirmDestructive } from '@/utils/dialogs';

import { AccessRow } from './access-row';

export const doctorInvitesKey = ['doctor-invites'];

/** Doctors without a Medifo account, invited by email to review chosen records with a one-time code. */
export function DoctorSection() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const invites = useQuery({ queryKey: doctorInvitesKey, queryFn: repository.getDoctorInvites });
  const stop = useMutation({
    mutationFn: repository.stopDoctorInvite,
    onSuccess: () => showToast(t('pt.stopped')),
    onError: () => showToast(t('common.error')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: doctorInvitesKey }),
  });
  const ask = (invite: DoctorInvite) =>
    confirmDestructive({
      title: t('share.stopFamilyTitle', { name: invite.name }),
      message: t('share.stopDoctorDesc'),
      cancel: t('common.cancel'),
      confirm: t('pt.stop'),
      onConfirm: () => stop.mutate(invite.id),
    });
  return (
    <AppCard style={styles.card}>
      <View style={styles.heading}>
        <IconTile icon={Stethoscope} size={36} />
        <View style={styles.text}>
          <AppText variant="headline" accessibilityRole="header">
            {t('share.outside')}
          </AppText>
          <AppText variant="label" color={colors.slate}>
            {t('share.outsideDesc')}
          </AppText>
        </View>
      </View>
      {invites.isPending ? <LoadingState rows={1} /> : null}
      {invites.isError ? <ErrorState error={invites.error} onRetry={() => invites.refetch()} /> : null}
      {invites.data?.map((invite) => (
        <AccessRow
          key={invite.id}
          title={invite.name}
          detail={`${invite.email} · ${t('share.records', { n: invite.recordCount })}`}
          status={invite.status}
          expiresAt={invite.expiresAt}
          onStop={() => ask(invite)}
          stopping={stop.isPending && stop.variables === invite.id}
        />
      ))}
      <Button variant="secondary" icon={UserPlus} label={t('share.inviteDoctor')} onPress={() => router.push('/doctor-invite')} />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  heading: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, gap: 2 },
});
