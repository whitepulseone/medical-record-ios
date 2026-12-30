import { Eye, FileText, FlaskConical, Pill, Stethoscope, type LucideIcon } from 'lucide-react-native';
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

interface Props {
  entries: Entry[];
  /** Leave out when the rows don't open anything. */
  onPressEntry?: (entry: Entry) => void;
  /** Adds a button that shows a record's file without opening the record. */
  onPreview?: (entry: Entry) => void;
}

/** A card of record rows. */
export function RecordList({ entries, onPressEntry, onPreview }: Props) {
  return (
    <AppCard padded={false} style={styles.card}>
      {entries.map((entry, i) => (
        <RecordRow
          key={entry.id}
          entry={entry}
          divider={i > 0}
          onPress={onPressEntry && (() => onPressEntry(entry))}
          onPreview={onPreview && entry.file?.state === 'available' ? () => onPreview(entry) : undefined}
        />
      ))}
    </AppCard>
  );
}

interface RowProps {
  entry: Entry;
  divider: boolean;
  onPress?: () => void;
  onPreview?: () => void;
}

function RecordRow({ entry, divider, onPress, onPreview }: RowProps) {
  const { t } = useT();
  return (
    <View style={[styles.rowWrap, divider && styles.divider]}>
      <Pressable
        accessible
        accessibilityRole={onPress ? 'button' : undefined}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <RowContent entry={entry} />
      </Pressable>
      {onPreview ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('file.preview')}: ${entryTitle(entry, t)}`}
          onPress={onPreview}
          style={({ pressed }) => [styles.preview, pressed && styles.pressed]}>
          <Eye size={20} color={colors.teal} />
        </Pressable>
      ) : null}
    </View>
  );
}

function RowContent({ entry }: { entry: Entry }) {
  const { t, date } = useT();
  return (
    <>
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
    </>
  );
}

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  rowWrap: { flexDirection: 'row' },
  row: { flex: 1, flexDirection: 'row', gap: spacing.md, paddingHorizontal: spacing.lg, paddingVertical: 14 },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  preview: { width: 48, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: 'rgba(15,118,110,0.08)' },
  // The badge sits on the right, or drops below the text when a long translation doesn't fit.
  content: { flex: 1, flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.md, rowGap: spacing.sm },
  text: { flexGrow: 1, flexShrink: 1, flexBasis: 160, gap: 2 },
});
