import { FileText, FlaskConical, Pill, Stethoscope, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Entry, EntryType } from '@/data/types';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { entryTitle } from '@/utils/entries';

import { AppCard } from './app-card';
import { AppText } from './app-text';
import { IconTile, type Tone } from './icon-tile';
import { StatusBadge } from './status-badge';

const typeIcons: Record<EntryType, { icon: LucideIcon; tone: Tone }> = {
  visit: { icon: Stethoscope, tone: 'teal' },
  prescription: { icon: Pill, tone: 'amber' },
  lab: { icon: FlaskConical, tone: 'sky' },
  document: { icon: FileText, tone: 'neutral' },
};

/** A card of record rows. Leave out `onPressEntry` when the rows don't open anything. */
export function RecordList({ entries, onPressEntry }: { entries: Entry[]; onPressEntry?: (entry: Entry) => void }) {
  return (
    <AppCard padded={false} style={styles.card}>
      {entries.map((entry, i) => (
        <RecordRow
          key={entry.id}
          entry={entry}
          divider={i > 0}
          onPress={onPressEntry && (() => onPressEntry(entry))}
        />
      ))}
    </AppCard>
  );
}

function RecordRow({ entry, divider, onPress }: { entry: Entry; divider: boolean; onPress?: () => void }) {
  const { t, date } = useT();
  return (
    <Pressable
      accessible
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress}
      style={({ pressed }) => [styles.row, divider && styles.divider, pressed && styles.pressed]}>
      <IconTile {...typeIcons[entry.type]} />
      <View style={styles.content}>
        <View style={styles.text}>
          {/* Record titles are written by the clinic and are not translated. */}
          <AppText variant="bodyStrong" lang={entry.documentKind ? undefined : 'en'}>
            {entryTitle(entry, t)}
          </AppText>
          {entry.clinic ? (
            <AppText variant="label" color={colors.slate}>
              {entry.clinic.name}
            </AppText>
          ) : null}
          <AppText variant="label" color={colors.slate}>
            {entry.clinicalDate ? date(entry.clinicalDate) : t('record.noDate')}
          </AppText>
          {entry.uploadedAt ? (
            <AppText variant="label" color={colors.slate}>
              {t('record.uploaded', { date: date(entry.uploadedAt) })}
            </AppText>
          ) : null}
        </View>
        <StatusBadge status={entry.status} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  row: { flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  pressed: { backgroundColor: 'rgba(15,118,110,0.08)' },
  // The badge sits on the right, or drops below the text when a long translation doesn't fit.
  content: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.sm },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 160, gap: 2 },
});
