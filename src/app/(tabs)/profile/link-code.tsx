import { useQuery } from '@tanstack/react-query';
import { KeyRound, RotateCw } from 'lucide-react-native';
import { StyleSheet } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconTile } from '@/components/icon-tile';
import { ErrorState, LoadingState } from '@/components/message-state';
import { SubPage } from '@/components/sub-page';
import { repository } from '@/data/repository';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

/** A code to show at the clinic, so staff can link the record they already have to this account. */
export default function LinkCodeScreen() {
  const { t, time } = useT();
  // Each visit makes a new code, so an old one is never shown again.
  const code = useQuery({ queryKey: ['link-code'], queryFn: repository.getLinkCode, staleTime: 0, gcTime: 0 });
  return (
    <SubPage aboveTabBar>
      {code.isPending ? <LoadingState rows={1} /> : null}
      {code.isError ? <ErrorState error={code.error} onRetry={() => code.refetch()} /> : null}
      {code.data ? (
        <AppCard style={styles.card}>
          <IconTile icon={KeyRound} tone="solid" size={56} />
          <AppText variant="largeTitle" lang="en" selectable style={styles.digits}>
            {code.data.code}
          </AppText>
          <AppText color={colors.slate} style={styles.centred}>
            {t('prof.linkCodeNote')}
          </AppText>
          <AppText variant="label" color={colors.slate}>
            {t('prof.validUntil', { time: time(code.data.expiresAt) })}
          </AppText>
        </AppCard>
      ) : null}
      {code.data ? (
        <Button variant="secondary" icon={RotateCw} label={t('prof.newCode')} onPress={() => code.refetch()} loading={code.isFetching} />
      ) : null}
    </SubPage>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: spacing.md },
  digits: { letterSpacing: 6 },
  centred: { textAlign: 'center' },
});
