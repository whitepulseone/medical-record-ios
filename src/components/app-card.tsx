import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, spacing } from '@/theme';

/** The rounded card behind most content. Pass `padded={false}` for lists that run edge to edge. */
export function AppCard({ padded = true, style, ...props }: ViewProps & { padded?: boolean }) {
  return <View {...props} style={[styles.card, padded && styles.padded, style]} />;
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
    boxShadow: '0px 8px 28px rgba(15,118,110,0.10)',
  },
  padded: { padding: spacing.lg },
});
