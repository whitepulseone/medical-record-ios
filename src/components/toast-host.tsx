import { useEffect } from 'react';
import { AccessibilityInfo, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { hideToast, useToast } from '@/state/toast';
import { colors, radius, spacing, TAB_BAR_HEIGHT } from '@/theme';

import { AppText } from './app-text';

const VISIBLE_MS = 3000;

/** Rendered once in the root layout. Screens call `showToast()`. */
export function ToastHost() {
  const insets = useSafeAreaInsets();
  const { message, id } = useToast();

  useEffect(() => {
    if (!message) return;
    AccessibilityInfo.announceForAccessibility(message);
    const timer = setTimeout(hideToast, VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [message, id]);

  if (!message) return null;
  return (
    <View pointerEvents="none" style={[styles.host, { bottom: insets.bottom + TAB_BAR_HEIGHT + spacing.lg }]}>
      <Animated.View key={id} entering={FadeInDown.duration(200)} exiting={FadeOut.duration(150)} style={styles.toast}>
        <AppText color={colors.white}>{message}</AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: spacing.lg, right: spacing.lg, alignItems: 'center' },
  toast: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.control,
    backgroundColor: colors.ink,
  },
});
