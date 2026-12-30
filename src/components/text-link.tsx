import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '@/theme';

import { AppText } from './app-text';

/** Teal words that act like a button, such as "Forgot password?". Tall enough to tap easily. */
export function TextLink({ label, onPress, style }: { label: string; onPress: () => void; style?: StyleProp<ViewStyle> }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      style={({ pressed }) => [styles.link, pressed && styles.pressed, style]}>
      <AppText variant="bodyStrong" color={colors.teal}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  link: { minHeight: 44, minWidth: 44, justifyContent: 'center' },
  pressed: { opacity: 0.6 },
});
