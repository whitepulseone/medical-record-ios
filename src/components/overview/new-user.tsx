import { router } from 'expo-router';
import { FileText } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { MessageState } from '@/components/message-state';
import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';

/** What Overview shows before the patient has any records. */
export function NewUser() {
  const { t } = useT();
  const steps = [t('ov.setUpUpload'), t('ov.setUpClinic'), t('ov.setUpShare')];
  return (
    <>
      <AppCard padded={false}>
        <MessageState
          icon={FileText}
          title={t('ov.noRecords')}
          message={t('ov.noRecordsDesc')}
          action={{ label: t('pt.upload'), onPress: () => router.navigate('/upload') }}
        />
      </AppCard>
      <AppCard style={styles.steps}>
        <AppText variant="label" color={colors.slate} accessibilityRole="header">
          {t('ov.setUp')}
        </AppText>
        {steps.map((step, i) => (
          <View key={step} accessible style={styles.step}>
            <View style={styles.number}>
              <AppText variant="label" allowFontScaling={false} color={colors.white}>
                {i + 1}
              </AppText>
            </View>
            <AppText style={styles.text}>{step}</AppText>
          </View>
        ))}
      </AppCard>
    </>
  );
}

const styles = StyleSheet.create({
  steps: { gap: spacing.md },
  step: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  number: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    backgroundColor: colors.teal,
  },
  text: { flex: 1 },
});
