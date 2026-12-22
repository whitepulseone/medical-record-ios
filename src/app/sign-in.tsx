import { Heart } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { Button } from '@/components/button';
import { EmergencyBanner } from '@/components/emergency-banner';
import { IconTile } from '@/components/icon-tile';
import { LanguageSwitch } from '@/components/language-switch';
import { SessionExpired } from '@/components/session-expired';
import { signIn, useSession } from '@/state/session';
import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';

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
        {/* All three open the sample account until the real sign-in pages are connected. */}
        <View style={styles.actions}>
          <Button label={t('auth.signIn')} onPress={signIn} />
          <Button variant="secondary" label={t('auth.signUp')} onPress={signIn} />
          <Button variant="secondary" icon={GoogleMark} label={t('auth.google')} onPress={signIn} />
          <AppText variant="caption" color={colors.slate} style={styles.centred}>
            {t('auth.adultsOnly')}
          </AppText>
          <EmergencyBanner />
        </View>
      </ScrollView>
    </View>
  );
}

/** Placeholder. Google only allows its own logo here, so replace this before release. */
function GoogleMark() {
  return (
    <View style={styles.google}>
      <AppText variant="caption" lang="en" allowFontScaling={false}>
        G
      </AppText>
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
  google: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
});
