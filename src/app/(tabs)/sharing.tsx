import { router } from 'expo-router';
import { Package, Plus, Share2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { ActingBlocked } from '@/components/acting-blocked';
import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ErrorState, LoadingState, MessageState } from '@/components/message-state';
import { Screen } from '@/components/screen';
import { ShareCard } from '@/components/share-card';
import { DoctorSection } from '@/components/sharing/doctor-section';
import { FamilySection } from '@/components/sharing/family-section';
import { useActing } from '@/data/acting';
import type { Share } from '@/data/types';
import { useAvailableClinics, useRevokeShare, useShares } from '@/data/use-sharing';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { confirmDestructive, showError } from '@/utils/dialogs';

const openNewShare = () => router.push('/new-share');

export default function SharingScreen() {
  const { t } = useT();
  const person = useActing((s) => s.person);
  // Only the patient themselves decides who sees their records.
  if (person) return <ActingBlocked title={t('nav.sharing')} message={t('acting.noSharing', { name: person.name })} />;
  return <OwnSharing />;
}

function OwnSharing() {
  const { t } = useT();
  const shares = useShares();
  // With every clinic already shared with, there is nothing to add.
  const canAdd = Boolean(useAvailableClinics().data?.length);
  const hasShares = Boolean(shares.data?.length);

  return (
    <Screen title={t('nav.sharing')}>
      <View style={styles.header}>
        <AppText variant="bodyStrong" accessibilityRole="header" style={styles.heading}>
          {t('pt.sharesTitle')}
        </AppText>
        {hasShares && canAdd ? (
          <Button label={t('pt.newShare')} icon={Plus} onPress={openNewShare} style={styles.add} />
        ) : null}
      </View>
      {shares.isPending ? <LoadingState /> : null}
      {shares.isError ? <ErrorState error={shares.error} onRetry={() => shares.refetch()} /> : null}
      {shares.data && !hasShares ? (
        <AppCard>
          <MessageState
            icon={Share2}
            title={t('pt.none')}
            message={t('pt.shareDesc')}
            action={{ label: t('pt.shareBtn'), icon: Plus, onPress: openNewShare }}
          />
        </AppCard>
      ) : null}
      {shares.data && hasShares ? <ShareList shares={shares.data} /> : null}
      <Button
        variant="secondary"
        icon={Package}
        label={t('share.package')}
        onPress={() => router.push({ pathname: '/new-share', params: { mode: 'package' } })}
      />
      <AppText variant="label" color={colors.slate} style={styles.note}>
        {t('share.packageDesc')}
      </AppText>
      <FamilySection />
      <DoctorSection />
    </Screen>
  );
}

function ShareList({ shares }: { shares: Share[] }) {
  const { t } = useT();
  const revoke = useRevokeShare();

  const confirmStop = (share: Share) =>
    confirmDestructive({
      title: t('share.stopTitle', { clinic: share.clinic.name }),
      message: t('share.stopDesc'),
      cancel: t('common.cancel'),
      confirm: t('pt.stop'),
      onConfirm: () =>
        revoke.mutate(share.id, {
          onSuccess: () => showToast(t('pt.stopped')),
          onError: () => showError(t('common.error')),
        }),
    });

  return (
    <>
      {shares.map((share) => (
        <ShareCard
          key={share.id}
          share={share}
          onStop={() => confirmStop(share)}
          stopping={revoke.isPending && revoke.variables === share.id}
        />
      ))}
      {shares.some((share) => share.status === 'active') ? (
        <AppText variant="label" color={colors.slate} style={styles.note}>
          {t('pt.revokeNote')}
        </AppText>
      ) : null}
    </>
  );
}

const styles = StyleSheet.create({
  // The button drops below the heading when a translation is too long for one line.
  header: {
    minHeight: 48,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.md,
    rowGap: spacing.sm,
  },
  heading: { flexGrow: 1, flexShrink: 1 },
  add: { paddingHorizontal: spacing.lg },
  note: { paddingHorizontal: spacing.xs },
});
