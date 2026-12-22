import { StyleSheet, View } from 'react-native';

import { colors, radius } from '@/theme';

import { AppText } from './app-text';

/** Initials in a circle. Always show the full name beside it: screen readers skip this. */
export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name
    .replace(/^Dr\.\s*/, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.circle, { width: size, height: size }]}>
      <AppText
        variant="bodyStrong"
        lang="en"
        allowFontScaling={false}
        color={colors.white}
        style={{ fontSize: size * 0.36 }}>
        {initials}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.teal,
  },
});
