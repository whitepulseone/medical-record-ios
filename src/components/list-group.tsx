import { Check, ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import type { Lang } from '@/i18n';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

/** A white box of rows with thin lines between them, as in iPhone settings. */
export function ListGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      {title ? (
        <AppText variant="label" color={colors.slate} accessibilityRole="header" style={styles.heading}>
          {title}
        </AppText>
      ) : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

/** A fact that can't be changed here. */
export function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View accessible style={[styles.row, styles.info]}>
      <AppText color={colors.slate}>{label}</AppText>
      <AppText style={styles.value}>{value}</AppText>
    </View>
  );
}

interface NavRowProps {
  label: string;
  /** The current choice, shown on the right. */
  value?: string;
  icon?: LucideIcon;
  onPress: () => void;
}

/** Opens another page. */
export function NavRow({ label, value, icon: Icon, onPress }: NavRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityValue={value ? { text: value } : undefined}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      {Icon ? <Icon size={20} color={colors.teal} /> : null}
      <AppText style={value ? undefined : styles.text}>{label}</AppText>
      {value ? (
        <AppText color={colors.slate} style={styles.value}>
          {value}
        </AppText>
      ) : null}
      <ChevronRight size={16} color={colors.slate} />
    </Pressable>
  );
}

interface OptionRowProps {
  /** `radio` when only one row can be chosen, `checkbox` when several can. */
  role: 'radio' | 'checkbox';
  title: string;
  subtitle?: string;
  selected: boolean;
  onPress: () => void;
  /** Set to "en" for names that are not translated. */
  titleLang?: Lang;
}

export function OptionRow({ role, title, subtitle, selected, onPress, titleLang }: OptionRowProps) {
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.text}>
        <AppText lang={titleLang}>{title}</AppText>
        {subtitle ? (
          <AppText variant="label" color={colors.slate}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <View style={styles.check}>{selected ? <Check size={20} color={colors.teal} /> : null}</View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  heading: { marginLeft: spacing.lg, textTransform: 'uppercase' },
  // The lines are the group's own colour showing through the gaps.
  group: { gap: 1, borderRadius: radius.control, overflow: 'hidden', backgroundColor: colors.hairline },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.lg,
    paddingRight: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
  },
  info: { minHeight: 44, paddingRight: spacing.lg },
  pressed: { backgroundColor: colors.frost },
  value: { flex: 1, textAlign: 'right' },
  text: { flex: 1, gap: 2 },
  check: { width: 20 },
});
