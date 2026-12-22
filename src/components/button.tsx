import type { ComponentType } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

const variants = {
  primary: { background: colors.teal, pressed: colors.tealDark, text: colors.white, border: colors.teal },
  secondary: { background: colors.white, pressed: colors.frost, text: colors.ink, border: colors.border },
  destructive: {
    background: colors.dangerSoft,
    pressed: colors.dangerBorder,
    text: colors.dangerText,
    border: colors.dangerBorder,
  },
  /** Red text on white, for leaving or stopping without losing anything. */
  quietRed: { background: colors.white, pressed: colors.frost, text: colors.danger, border: colors.white },
} as const;

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: keyof typeof variants;
  icon?: ComponentType<{ size?: number; color?: string }>;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'primary', icon: Icon, disabled, loading, style }: ButtonProps) {
  const look = variants[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: inactive, busy: loading }}
      disabled={inactive}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? look.pressed : look.background, borderColor: look.border },
        inactive && styles.inactive,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={look.text} />
      ) : (
        Icon && <Icon size={18} color={look.text} />
      )}
      <AppText variant="bodyStrong" color={look.text} style={styles.label}>
        {label}
      </AppText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingHorizontal: 20,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1,
  },
  inactive: { opacity: 0.45 },
  label: { flexShrink: 1, textAlign: 'center' },
});
