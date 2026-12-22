import { router } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { useNotifications } from '@/data/use-notifications';
import { useT } from '@/state/settings';
import { colors, radius } from '@/theme';

/** Opens Notifications. The red dot means something is unread. */
export function NotificationBell() {
  const { t } = useT();
  const unread = useNotifications().data?.filter((item) => !item.read).length ?? 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('ov.notifications')}
      accessibilityValue={unread > 0 ? { text: t('notif.unreadCount', { n: unread }) } : undefined}
      // From a tab without its own copy of the page, this opens it in Overview, with Overview behind it.
      onPress={() => router.navigate('/notifications', { withAnchor: true })}
      style={({ pressed }) => [styles.bell, pressed && styles.pressed]}>
      <Bell size={20} color={colors.ink} />
      {unread > 0 ? <View style={styles.dot} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bell: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: 'rgba(11,31,42,0.1)',
    backgroundColor: colors.white,
  },
  pressed: { backgroundColor: colors.frost },
  dot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: radius.full,
    backgroundColor: colors.unread,
  },
});
