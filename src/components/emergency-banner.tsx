import { Phone, TriangleAlert } from 'lucide-react-native';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';

/** "Not for emergencies", with a full-size button that calls the 1990 ambulance service. */
export function EmergencyBanner() {
  const { t } = useT();
  return (
    <View style={styles.banner}>
      <TriangleAlert size={20} color={colors.dangerText} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" color={colors.dangerText}>
          {t('emergency.lead')}
        </AppText>
        <Pressable accessibilityRole="button" onPress={() => Linking.openURL('tel:1990')} style={styles.call}>
          <Phone size={16} color={colors.dangerText} />
          <AppText variant="bodyStrong" color={colors.dangerText} style={styles.callText}>
            {t('emergency.call')}
          </AppText>
        </Pressable>
        <AppText variant="label" color={colors.dangerText}>
          {t('emergency.rest')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
    backgroundColor: colors.dangerSoft,
  },
  text: { flex: 1 },
  call: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  callText: { flexShrink: 1, textDecorationLine: 'underline' },
});
