import { Check, ChevronDown, ChevronUp, PenLine } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { IconTile } from '@/components/icon-tile';
import { StatusBadge } from '@/components/status-badge';
import type { EntryVersion } from '@/data/types';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

import { RecordHeading } from './record-section';

/** Every version of a record, newest first. Older ones open to show the text they had. */
export function VersionHistory({ versions }: { versions: EntryVersion[] }) {
  const { t } = useT();
  return (
    <View style={styles.box}>
      <RecordHeading>{t('profile.history')}</RecordHeading>
      <AppCard padded={false} style={styles.card}>
        {versions
          .map((version, i) => (
            <VersionRow key={version.at} version={version} number={i + 1} current={i === versions.length - 1} />
          ))
          .reverse()}
      </AppCard>
    </View>
  );
}

function VersionRow({ version, number, current }: { version: EntryVersion; number: number; current: boolean }) {
  const { t, date } = useT();
  const [open, setOpen] = useState(false);
  const first = number === 1;
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <View style={!current && styles.divider}>
      <Pressable
        accessible
        accessibilityRole={current ? undefined : 'button'}
        accessibilityState={current ? undefined : { expanded: open }}
        disabled={current}
        onPress={() => setOpen(!open)}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <IconTile icon={first ? Check : PenLine} tone={first ? 'teal' : 'violet'} />
        <View style={styles.text}>
          <AppText variant="bodyStrong">
            {t(first ? 'record.versionSigned' : 'record.versionAmended', { n: number })}
          </AppText>
          <AppText variant="label" color={colors.slate}>
            {[date(version.at), first ? t('profile.original') : version.reason].filter(Boolean).join(' · ')}
          </AppText>
        </View>
        {current ? <StatusBadge status="current" /> : <Chevron size={18} color={colors.slate} />}
      </Pressable>
      {open ? (
        <View style={styles.old}>
          <AppText variant="label" color={colors.dangerText}>
            {t('record.replaced')}
          </AppText>
          <AppText lang="en" color={colors.slate}>
            {version.text}
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: spacing.sm },
  card: { overflow: 'hidden' },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  pressed: { backgroundColor: 'rgba(15,118,110,0.08)' },
  text: { flex: 1, gap: 2 },
  old: { gap: spacing.xs, paddingHorizontal: spacing.lg, paddingBottom: spacing.lg },
});
