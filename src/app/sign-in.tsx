import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthPage } from '@/components/auth-page';
import { EmergencyBanner } from '@/components/emergency-banner';
import { SessionExpired } from '@/components/session-expired';
import { SignInForm } from '@/components/sign-in-form';
import { TextLink } from '@/components/text-link';
import { useSession } from '@/state/session';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

/** What the app shows to anyone who is not signed in. */
export default function SignInScreen() {
  return useSession((s) => s.expired) ? <SessionExpired /> : <Welcome />;
}

function Welcome() {
  const { t } = useT();
  return (
    <AuthPage title={t('auth.signIn')} art>
      <SignInForm />
      <View style={styles.switch}>
        <AppText color={colors.slate}>{t('auth.newPatient')}</AppText>
        <TextLink label={t('auth.signUp')} onPress={() => router.push('/sign-up')} />
      </View>
      <View style={styles.notes}>
        <AppText variant="caption" color={colors.slate} style={styles.centred}>
          {t('auth.adultsOnly')}
        </AppText>
        <EmergencyBanner />
      </View>
    </AuthPage>
  );
}

const styles = StyleSheet.create({
  switch: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 6 },
  // Sits at the bottom, and scrolls on small phones or with large text.
  notes: { marginTop: 'auto', gap: spacing.md },
  centred: { textAlign: 'center' },
});
