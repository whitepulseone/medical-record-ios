import { useQueryClient } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

import { ActingBanner } from './acting-banner';
import { AppText } from './app-text';
import { Backdrop } from './backdrop';
import { LanguageSwitch } from './language-switch';
import { NotificationBell } from './notification-bell';
import { OfflineBanner } from './offline-banner';

interface Props {
  title: string;
  children: ReactNode;
  /** Off on Profile, which has its own language row. */
  languageSwitch?: boolean;
}

/** Shared frame for the five tab screens: language switch and bell, large title, scrolling content. */
export function Screen({ title, children, languageSwitch = true }: Props) {
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const [refreshing, setRefreshing] = useState(false);
  // Pull down to load everything on screen again, the bell included.
  const refresh = async () => {
    setRefreshing(true);
    await queryClient.refetchQueries({ type: 'active' }).catch(() => {});
    setRefreshing(false);
  };
  return (
    <View style={styles.page}>
      <Backdrop />
      <ScrollView
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={colors.teal} />}
        contentContainerStyle={[styles.content, { paddingTop: insets.top }]}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled">
        <View style={styles.toolbar}>
          {languageSwitch ? <LanguageSwitch /> : null}
          <NotificationBell />
        </View>
        <AppText variant="largeTitle" accessibilityRole="header">
          {title}
        </AppText>
        <View style={styles.body}>
          <ActingBanner />
          <OfflineBanner />
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  toolbar: {
    minHeight: 44,
    marginBottom: spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: spacing.sm,
  },
  body: { flexGrow: 1, marginTop: spacing.lg, gap: spacing.md },
});
