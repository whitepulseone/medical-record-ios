import { StyleSheet, View } from 'react-native';

import { colors, levelColors, radius } from '@/theme';

interface Props {
  value: number;
  /** The ends of the bar. */
  min: number;
  max: number;
  /** Where "slightly high" starts. */
  target: number;
  /** Where "high" starts. */
  high: number;
}

/** Normal, slightly high and high as three coloured parts, with a marker at the value. */
export function RangeBar({ value, min, max, target, high }: Props) {
  const share = (from: number, to: number) => Math.max(0, (Math.min(to, max) - Math.max(from, min)) / (max - min));
  const position = Math.min(Math.max((value - min) / (max - min), 0), 1);
  return (
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={styles.bar}>
      <View style={[styles.part, { flex: share(min, target), backgroundColor: levelColors.inRange.bar }]} />
      <View style={[styles.part, { flex: share(target, high), backgroundColor: levelColors.borderline.bar }]} />
      <View style={[styles.part, { flex: share(high, max), backgroundColor: levelColors.high.bar }]} />
      <View style={[styles.marker, { left: `${position * 100}%` }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { height: 10, flexDirection: 'row', borderRadius: radius.full, overflow: 'visible' },
  part: { height: 10 },
  marker: {
    position: 'absolute',
    top: -4,
    width: 4,
    height: 18,
    marginLeft: -2,
    borderRadius: 2,
    backgroundColor: colors.ink,
  },
});
