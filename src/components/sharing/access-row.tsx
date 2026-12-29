import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LevelChip } from '@/components/level-chip';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import type { Level } from '@/utils/health';

type Status = 'invited' | 'active' | 'expired' | 'revoked';

const looks: Record<Status, Level> = { invited: 'borderline', active: 'inRange', expired: 'noData', revoked: 'noData' };

interface Props {
  title: string;
  detail: string;
  status: Status;
  expiresAt: string;
  onStop: () => void;
  stopping: boolean;
}

/** A person given access: who, what they may do, until when, and a way to end it. */
export function AccessRow({ title, detail, status, expiresAt, onStop, stopping }: Props) {
  const { t, date } = useT();
  const open = status === 'invited' || status === 'active';
  return (
    <View style={styles.row}>
      <View accessible style={styles.text}>
        <AppText variant="bodyStrong" lang="en">
          {title}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {open ? `${detail} · ${t('pt.until', { date: date(expiresAt) })}` : detail}
        </AppText>
        <LevelChip level={looks[status]} label={t(`share.status.${status}`)} />
      </View>
      {open ? <Button variant="quietRed" label={t('pt.stop')} onPress={onStop} loading={stopping} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: spacing.sm, paddingVertical: spacing.sm, borderTopWidth: 1, borderTopColor: colors.hairline },
  text: { gap: spacing.xs },
});
