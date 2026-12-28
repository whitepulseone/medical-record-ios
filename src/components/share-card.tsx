import { Building2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { Share } from '@/data/types';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

import { AppCard } from './app-card';
import { AppText } from './app-text';
import { Button } from './button';
import { IconTile } from './icon-tile';
import { StatusBadge } from './status-badge';

interface Props {
  share: Share;
  onStop: () => void;
  /** True while the request to stop sharing is on its way. */
  stopping?: boolean;
}

export function ShareCard({ share, onStop, stopping }: Props) {
  const { t, date } = useT();
  const active = share.status === 'active';
  const about = [share.isPackage ? t('share.package') : share.purpose, share.recordCount ? t('share.records', { n: share.recordCount }) : null]
    .filter(Boolean)
    .join(' · ');
  const when = {
    active: () => t('pt.until', { date: date(share.expiresAt) }),
    expired: () => t('share.endedOn', { date: date(share.expiresAt) }),
    revoked: () => t('share.stoppedOn', { date: date(share.revokedAt ?? share.expiresAt) }),
  }[share.status]();
  return (
    <AppCard style={[styles.card, !active && styles.ended]}>
      <View accessible style={styles.row}>
        <IconTile icon={Building2} tone={active ? 'sky' : 'neutral'} />
        <View style={styles.text}>
          <AppText variant="bodyStrong" lang="en">
            {share.clinic.name}
          </AppText>
          <AppText variant="label" color={colors.slate}>
            {[share.clinic.city, about].filter(Boolean).join(' · ')}
          </AppText>
          <View style={styles.status}>
            <StatusBadge status={share.status} />
            <AppText variant="label" color={colors.slate}>
              {when}
            </AppText>
          </View>
        </View>
      </View>
      {active ? <Button variant="destructive" label={t('pt.stop')} onPress={onStop} loading={stopping} /> : null}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  ended: { backgroundColor: 'rgba(255,255,255,0.4)', boxShadow: undefined },
  row: { flexDirection: 'row', gap: spacing.md },
  text: { flex: 1, gap: 2 },
  status: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: spacing.sm,
    rowGap: spacing.xs,
    marginTop: spacing.xs,
  },
});
