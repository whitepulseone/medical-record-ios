import DateTimePicker from '@react-native-community/datetimepicker';
import { CalendarDays } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';
import { fromDay, toDay } from '@/utils/dates';

import { AppText } from './app-text';

export interface DateFieldProps {
  label: string;
  /** A day such as "2026-12-02". */
  value: string;
  onChange: (day: string) => void;
  /** The latest day that can be picked. */
  max?: string;
}

/** Shows a date. Tapping it opens the phone's own calendar. */
export function DateField({ label, value, onChange, max }: DateFieldProps) {
  const { lang, date } = useT();
  const [open, setOpen] = useState(false);
  return (
    <View style={styles.field}>
      <AppText variant="label">{label}</AppText>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityValue={{ text: date(value) }}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={[styles.box, open && styles.open]}>
        <AppText>{date(value)}</AppText>
        <CalendarDays size={20} color={colors.slate} />
      </Pressable>
      {open ? (
        <View style={Platform.OS === 'ios' && styles.calendar}>
          <DateTimePicker
            mode="date"
            display={Platform.OS === 'ios' ? 'inline' : 'default'}
            value={fromDay(value)}
            maximumDate={max ? fromDay(max) : undefined}
            onValueChange={(_, picked) => {
              setOpen(false);
              onChange(toDay(picked));
            }}
            onDismiss={() => setOpen(false)}
            locale={lang}
            accentColor={colors.teal}
            themeVariant="light"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 6 },
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  open: { borderColor: colors.teal },
  calendar: { padding: spacing.sm, borderRadius: radius.control, backgroundColor: colors.white },
});
