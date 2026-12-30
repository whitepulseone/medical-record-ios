import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import { Eye } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LevelChip } from '@/components/level-chip';
import { ListGroup, OptionRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { familyKey } from '@/components/sharing/family-section';
import { SubPage } from '@/components/sub-page';
import { setActingFor } from '@/data/acting';
import { repository } from '@/data/repository';
import type { FamilyInvite } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { confirmDestructive } from '@/utils/dialogs';

/** People who invited this patient to see their records. Accepting needs a confirmation of being an adult. */
export default function FamilyScreen() {
  const { t } = useT();
  const family = useQuery({ queryKey: familyKey, queryFn: repository.getFamily });
  const incoming = family.data?.incoming ?? [];
  return (
    <SubPage aboveTabBar>
      {family.isPending ? <LoadingState rows={2} /> : null}
      {family.isError ? <ErrorState error={family.error} onRetry={() => family.refetch()} /> : null}
      {family.data && incoming.length === 0 ? <AppText color={colors.slate}>{t('prof.noIncoming')}</AppText> : null}
      {incoming.map((invite) => (
        <Invite key={invite.id} invite={invite} />
      ))}
    </SubPage>
  );
}

function Invite({ invite }: { invite: FamilyInvite }) {
  const { t, date } = useT();
  const queryClient = useQueryClient();
  const [adult, setAdult] = useState(false);
  const refresh = () => queryClient.invalidateQueries({ queryKey: familyKey });
  const accept = useMutation({ mutationFn: repository.acceptFamily, onError: () => showToast(t('common.error')), onSettled: refresh });
  const stop = useMutation({ mutationFn: repository.stopFamily, onError: () => showToast(t('common.error')), onSettled: refresh });
  const actions = [t('share.action.view'), invite.canUpload ? t('share.action.upload') : null].filter(Boolean).join(' · ');
  return (
    <AppCard style={styles.card}>
      <View accessible style={styles.text}>
        <AppText variant="headline" lang="en">
          {invite.patientName}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {`${actions} · ${t('pt.until', { date: date(invite.expiresAt) })}`}
        </AppText>
        <LevelChip level={invite.status === 'active' ? 'inRange' : 'borderline'} label={t(`share.status.${invite.status}`)} />
      </View>
      {invite.status === 'invited' ? (
        <>
          <ListGroup>
            <OptionRow role="checkbox" title={t('prof.confirmAdult')} selected={adult} onPress={() => setAdult(!adult)} />
          </ListGroup>
          <Button label={t('prof.accept')} onPress={() => accept.mutate(invite.id)} loading={accept.isPending} disabled={!adult} />
        </>
      ) : invite.status === 'active' ? (
        <Button
          icon={Eye}
          label={t('acting.view', { name: invite.patientName })}
          onPress={() => {
            setActingFor({ patientId: invite.patientId, name: invite.patientName, canUpload: invite.canUpload });
            router.navigate('/');
          }}
        />
      ) : null}
      {/* The server only lets someone leave after they accepted. An invite can't be declined yet. */}
      {invite.status === 'active' ? (
        <Button
          variant="quietRed"
          label={t('pt.stop')}
          loading={stop.isPending}
          onPress={() =>
            confirmDestructive({
              title: t('prof.leaveTitle', { name: invite.patientName }),
              message: t('prof.leaveDesc'),
              cancel: t('common.cancel'),
              confirm: t('pt.stop'),
              onConfirm: () => stop.mutate(invite.id),
            })
          }
        />
      ) : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  text: { gap: spacing.xs },
});
