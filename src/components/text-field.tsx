import { Eye, EyeOff } from 'lucide-react-native';
import { useState, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance, type TextInputProps } from 'react-native';

import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';
import { textStyle } from '@/theme/fonts';

import { AppText } from './app-text';

interface Props extends Omit<TextInputProps, 'style' | 'accessibilityLabel' | 'secureTextEntry'> {
  label: string;
  error?: string;
  /** A small line under the field, shown while there is no error. */
  hint?: string;
  /** A password: hidden, with a button that shows it. */
  password?: boolean;
  ref?: Ref<TextInputInstance>;
}

export function TextField({ label, error, hint, password, onFocus, onBlur, ...props }: Props) {
  const { lang, t } = useT();
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const { fontFamily, fontSize } = textStyle('body', lang);
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <View>
        <TextInput
          {...props}
          secureTextEntry={password && !shown}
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
          style={[
            styles.input,
            { fontFamily, fontSize },
            props.multiline && styles.multiline,
            password && styles.withButton,
            focused && styles.focused,
            error ? styles.invalid : null,
          ]}
        />
        {password ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t(shown ? 'auth.hidePassword' : 'auth.showPassword')}
            onPress={() => setShown(!shown)}
            style={styles.eye}>
            {shown ? <EyeOff size={22} color={colors.slate} /> : <Eye size={22} color={colors.slate} />}
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText variant="caption" color={colors.dangerText} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      ) : hint ? (
        <AppText variant="caption" color={colors.slate}>
          {hint}
        </AppText>
      ) : null}
    </View>
  );
}

const EYE_SIZE = 44;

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
  withButton: { paddingRight: EYE_SIZE + spacing.sm },
  focused: { borderColor: colors.teal, boxShadow: `0 0 0 3px ${colors.focusRing}` },
  invalid: { borderColor: colors.danger },
  eye: {
    position: 'absolute',
    right: spacing.xs,
    top: 0,
    bottom: 0,
    width: EYE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
