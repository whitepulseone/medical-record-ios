import { Heart } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { EmergencyBanner } from '@/components/emergency-banner';
import { IconTile } from '@/components/icon-tile';
import { LanguageSwitch } from '@/components/language-switch';
import { SessionExpired } from '@/components/session-expired';
import { SignInForm } from '@/components/sign-in-form';
import { useSession } from '@/state/session';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

/** What the app shows to anyone who is not signed in. */
export default function SignInScreen() {
  return useSession((s) => s.expired) ? <SessionExpired /> : <Welcome />;
}

function Welcome() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <Backdrop />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.lg },
        ]}>
        <View style={styles.header}>
          {/* Swap the heart for the Medifo logo when there is one. */}
          <IconTile icon={Heart} tone="solid" />
          <AppText variant="title" lang="en" style={styles.name}>
            {t('app.name')}
          </AppText>
          <LanguageSwitch />
        </View>
        <View style={styles.intro}>
          <AppText variant="largeTitle" accessibilityRole="header">
            {t('welcome.title')}
          </AppText>
          <AppText color={colors.slate}>{t('welcome.desc')}</AppText>
        </View>
        {/* For testing, the app has its own form. Keycloak's page (`openSignIn`) adds Google sign-in, new accounts and password resets. */}
        <View style={styles.actions}>
          <SignInForm />
          <AppText variant="caption" color={colors.slate} style={styles.centred}>
            {t('auth.adultsOnly')}
          </AppText>
          <EmergencyBanner />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, paddingHorizontal: 20 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { flex: 1 },
  intro: { marginTop: 44, marginBottom: spacing.xxl, gap: spacing.md },
  // Sits at the bottom, and scrolls on small phones or with large text.
  actions: { marginTop: 'auto', gap: spacing.md },
  centred: { textAlign: 'center' },
});
