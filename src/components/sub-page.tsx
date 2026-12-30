import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { spacing } from '@/theme';

import { ActingBanner } from './acting-banner';
import { OfflineBanner } from './offline-banner';

interface Props {
  children: ReactNode;
  /** True inside the tabs, where the tab bar already covers the home bar area. */
  aboveTabBar?: boolean;
}

/** Scrolling content for a page with a header bar. Stays above the keyboard and the home bar. */
export function SubPage({ children, aboveTabBar }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[styles.content, { paddingBottom: (aboveTabBar ? 0 : insets.bottom) + spacing.lg }]}>
      <ActingBanner />
      <OfflineBanner />
      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, gap: spacing.xl, paddingHorizontal: spacing.lg, paddingTop: spacing.sm },
});
