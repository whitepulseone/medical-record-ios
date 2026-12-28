import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { UserPlus, Users } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconTile } from '@/components/icon-tile';
import { ErrorState, LoadingState } from '@/components/message-state';
import { repository } from '@/data/repository';
import type { FamilyAccess } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { confirmDestructive } from '@/utils/dialogs';

import { AccessRow } from './access-row';

export const familyKey = ['family'];

/** Trusted adults who can see the patient's records, and optionally upload for them. */
export function FamilySection() {
  const { t } = useT();
  const queryClient = useQueryClient();
  const family = useQuery({ queryKey: familyKey, queryFn: repository.getFamily });
  const stop = useMutation({
    mutationFn: repository.stopFamily,
    onSuccess: () => showToast(t('pt.stopped')),
    onError: () => showToast(t('common.error')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: familyKey }),
  });
  const ask = (access: FamilyAccess) =>
    confirmDestructive({
      title: t('share.stopFamilyTitle', { name: access.name ?? access.email }),
      message: t('share.stopFamilyDesc'),
      cancel: t('common.cancel'),
      confirm: t('pt.stop'),
      onConfirm: () => stop.mutate(access.id),
    });
  return (
    <AppCard style={styles.card}>
      <View style={styles.heading}>
        <IconTile icon={Users} size={36} />
        <View style={styles.text}>
          <AppText variant="headline" accessibilityRole="header">
            {t('share.family')}
          </AppText>
          <AppText variant="label" color={colors.slate}>
            {t('share.familyDesc')}
          </AppText>
        </View>
      </View>
      {family.isPending ? <LoadingState rows={1} /> : null}
      {family.isError ? <ErrorState error={family.error} onRetry={() => family.refetch()} /> : null}
      {family.data?.outgoing.map((access) => (
        <AccessRow
          key={access.id}
          title={access.name ?? access.email}
          detail={[t('share.action.view'), access.canUpload ? t('share.action.upload') : null].filter(Boolean).join(' · ')}
          status={access.status}
          expiresAt={access.expiresAt}
          onStop={() => ask(access)}
          stopping={stop.isPending && stop.variables === access.id}
        />
      ))}
      <Button variant="secondary" icon={UserPlus} label={t('share.inviteFamily')} onPress={() => router.push('/family-invite')} />
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  heading: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, gap: 2 },
});
