import { Bell, CalendarDays, Clock, FilePlus, Share2, ShieldCheck, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import type { AppNotification, EntryType } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';
import { timeAgo } from '@/utils/time-ago';

import { AppText } from './app-text';
import { IconTile, type Tone } from './icon-tile';

const looks: Record<AppNotification['kind'], { icon: LucideIcon; tone: Tone }> = {
  waitingReview: { icon: Clock, tone: 'amber' },
  verified: { icon: ShieldCheck, tone: 'teal' },
  recordAdded: { icon: FilePlus, tone: 'sky' },
  followUp: { icon: CalendarDays, tone: 'teal' },
  shareEnded: { icon: Share2, tone: 'neutral' },
  update: { icon: Bell, tone: 'teal' },
};

const addedText: Record<EntryType, TextKey> = {
  visit: 'notif.addedVisit',
  prescription: 'notif.addedPrescription',
  lab: 'notif.addedLab',
  document: 'notif.addedDocument',
};

interface Props {
  item: AppNotification;
  /** The time the list was opened. */
  now: number;
  onPress: () => void;
}

export function NotificationRow({ item, now, onPress }: Props) {
  const { t, date } = useT();

  const text = () => {
    switch (item.kind) {
      case 'waitingReview':
        return t('ov.noteReview');
      case 'verified':
        return t('notif.verified');
      case 'recordAdded':
        return t(addedText[item.recordType], { clinic: item.clinic.name });
      case 'followUp':
        return t('ov.noteFollow', { doctor: item.doctor, date: date(item.date) });
      case 'shareEnded':
        return t('notif.shareEnded', { clinic: item.clinic.name });
      case 'update':
        return t(`notif.update.${item.update}`);
    }
  };

  return (
    <Pressable
      accessible
      accessibilityRole="button"
      accessibilityValue={item.read ? undefined : { text: t('notif.unread') }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <IconTile {...looks[item.kind]} size={36} />
      <View style={styles.text}>
        <AppText variant={item.read ? 'body' : 'bodyStrong'}>{text()}</AppText>
        <AppText variant="label" color={colors.slate}>
          {timeAgo(item.at, now, { t, date })}
        </AppText>
      </View>
      {item.read ? null : <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  pressed: { backgroundColor: colors.frost },
  text: { flex: 1, gap: 2 },
  dot: { width: 10, height: 10, marginTop: 6, borderRadius: radius.full, backgroundColor: colors.teal },
});
