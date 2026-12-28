import { useState, type Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';
import { textStyle } from '@/theme/fonts';

import { AppText } from './app-text';

interface Props extends Omit<TextInputProps, 'style' | 'accessibilityLabel'> {
  label: string;
  error?: string;
  ref?: Ref<TextInputInstance>;
}

export function TextField({ label, error, onFocus, onBlur, ...props }: Props) {
  const { lang } = useT();
  const [focused, setFocused] = useState(false);
  const { fontFamily, fontSize } = textStyle('body', lang);
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        {...props}
        accessibilityLabel={error ? `${label}, ${error}` : label}
        placeholderTextColor={colors.slate}
        selectionColor={colors.teal}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[styles.input, { fontFamily, fontSize }, props.multiline && styles.multiline, focused && styles.focused, error ? styles.invalid : null]}
      />
      {error ? (
        <AppText variant="caption" color={colors.dangerText} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  input: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
    color: colors.ink,
  },
  multiline: { minHeight: 120, paddingVertical: spacing.md, textAlignVertical: 'top' },
  focused: { borderColor: colors.teal },
  invalid: { borderColor: colors.danger },
});
