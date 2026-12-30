import { router } from 'expo-router';
import { Users } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { setActingFor, useActing } from '@/data/acting';
import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';
import { Button } from './button';

/** Says whose records are on screen while the patient views a family member's, with the way back. */
export function ActingBanner() {
  const { t } = useT();
  const person = useActing((s) => s.person);
  if (!person) return null;
  return (
    <View accessibilityRole="summary" style={styles.banner}>
      <View style={styles.text}>
        <Users size={20} color={colors.tealDark} />
        <AppText variant="bodyStrong" color={colors.tealDark} style={styles.flex}>
          {t('acting.banner', { name: person.name })}
        </AppText>
      </View>
      <Button variant="secondary" label={t('acting.stop')} onPress={() => stopViewing()} />
    </View>
  );
}

/** Back to the patient's own records, on their Overview. */
export function stopViewing() {
  setActingFor(null);
  router.navigate('/');
}

const styles = StyleSheet.create({
  banner: { gap: spacing.sm, padding: spacing.md, borderRadius: radius.control, backgroundColor: colors.tealSoft },
  text: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  flex: { flex: 1 },
});
