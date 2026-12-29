import { router, Stack, type Href } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ListGroup } from '@/components/list-group';
import { ErrorState, LoadingState, MessageState } from '@/components/message-state';
import { NotificationRow } from '@/components/notification-row';
import { SubPage } from '@/components/sub-page';
import type { AppNotification, UpdateKind } from '@/data/types';
import { useMarkNotificationsRead, useNotifications } from '@/data/use-notifications';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { openRecord } from '@/utils/open-record';

/** Where each piece of news is about. The others are about the timeline. */
const updatePages: Partial<Record<UpdateKind, Href>> = {
  documentRejected: '/upload',
  exportReady: '/profile/export',
  requestDecided: '/profile',
  accountLinked: '/profile',
  familyAccepted: '/sharing',
  familyEnded: '/sharing',
  doctorOpened: '/sharing',
  appointmentConfirmed: '/',
  appointmentCancelled: '/',
  appointmentReminder: '/',
};

function openPage(item: AppNotification) {
  switch (item.kind) {
    case 'followUp':
      // The follow-up card is on Overview.
      return router.dismissTo('/');
    case 'shareEnded':
      return router.navigate('/sharing');
    case 'update':
      if (item.recordId) return openRecord({ id: item.recordId });
      return router.navigate(updatePages[item.update] ?? '/timeline');
    default:
      return openRecord({ id: item.recordId });
  }
}

export default function NotificationsScreen() {
  const { t } = useT();
  const [now] = useState(() => Date.now());
  const notifications = useNotifications();
  const { mutate: markRead } = useMarkNotificationsRead();

  const all = notifications.data ?? [];
  const unread = all.filter((item) => !item.read);
  const groups = [
    { title: t('notif.new'), items: unread },
    { title: t('notif.earlier'), items: all.filter((item) => item.read) },
  ];

  const open = (item: AppNotification) => {
    if (!item.read) markRead([item.id]);
    openPage(item);
  };

  const markAll = () => (
    <Pressable
      accessibilityRole="button"
      onPress={() => markRead(unread.map((item) => item.id))}
      style={({ pressed }) => [styles.markAll, pressed && styles.pressed]}>
      <AppText color={colors.teal}>{t('notif.readAll')}</AppText>
    </Pressable>
  );

  return (
    <SubPage aboveTabBar>
      <Stack.Screen options={{ headerRight: unread.length > 0 ? markAll : undefined }} />
      <AppText variant="largeTitle" accessibilityRole="header">
        {t('ov.notifications')}
      </AppText>
      {notifications.isPending ? <LoadingState /> : null}
      {notifications.isError ? <ErrorState error={notifications.error} onRetry={() => notifications.refetch()} /> : null}
      {notifications.data?.length === 0 ? (
        <View style={styles.empty}>
          <MessageState icon={Bell} title={t('notif.empty')} message={t('notif.emptyDesc')} />
        </View>
      ) : null}
      {groups.map(({ title, items }) =>
        items.length > 0 ? (
          <ListGroup key={title} title={title}>
            {items.map((item) => (
              <NotificationRow key={item.id} item={item} now={now} onPress={() => open(item)} />
            ))}
          </ListGroup>
        ) : null,
      )}
    </SubPage>
  );
}

const styles = StyleSheet.create({
  markAll: { minHeight: 44, justifyContent: 'center', paddingHorizontal: spacing.sm },
  pressed: { opacity: 0.5 },
  empty: { flex: 1, justifyContent: 'center', paddingBottom: spacing.xxl },
});
