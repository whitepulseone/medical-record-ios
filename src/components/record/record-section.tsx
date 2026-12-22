import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { colors, spacing } from '@/theme';

/** A small grey heading for one part of a record. */
export function RecordHeading({ children }: { children: string }) {
  return (
    <AppText variant="label" color={colors.slate} accessibilityRole="header" style={styles.heading}>
      {children}
    </AppText>
  );
}

export function RecordSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <AppCard>
      <View style={styles.section}>
        <RecordHeading>{title}</RecordHeading>
        {children}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  heading: { textTransform: 'uppercase' },
  section: { gap: spacing.sm },
});
