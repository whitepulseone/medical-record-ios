import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

/** Seven small bars, oldest day first, filled on the days a medicine was taken. */
export function WeekBars({ days, label }: { days: boolean[]; label: string }) {
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} style={styles.row}>
      {days.map((taken, i) => (
        <View key={i} style={[styles.bar, taken ? styles.taken : styles.missed]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 3 },
  bar: { width: 6, height: 18, borderRadius: radius.full },
  taken: { backgroundColor: colors.teal },
  missed: { backgroundColor: colors.hairline },
});
