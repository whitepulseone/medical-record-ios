import { Heart, Lock } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { Backdrop } from './backdrop';
import { EmergencyBanner } from './emergency-banner';
import { IconTile } from './icon-tile';
import { MessageState } from './message-state';
import { SignInForm } from './sign-in-form';

export function SessionExpired() {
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
        <View style={styles.brand}>
          <IconTile icon={Heart} tone="solid" size={28} />
          <AppText variant="headline" lang="en">
            {t('app.name')}
          </AppText>
        </View>
        <View accessibilityRole="alert" style={styles.message}>
          <MessageState large icon={Lock} title={t('session.title')} message={t('session.desc')} />
        </View>
        <SignInForm />
        <EmergencyBanner />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, gap: spacing.md, paddingHorizontal: spacing.lg },
  brand: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, minHeight: 44 },
  message: { flexGrow: 1, justifyContent: 'center' },
});
