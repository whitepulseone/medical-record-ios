import { Redirect, router, Stack, useGlobalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { ErrorState, OfflineState } from '@/components/message-state';
import { useOnline } from '@/data/online';
import { useAvailableClinics } from '@/data/use-sharing';
import { NewShareProvider } from '@/state/new-share';
import { useT } from '@/state/settings';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

export default function NewShareLayout() {
  const { t, lang } = useT();
  const { recordId } = useGlobalSearchParams<{ recordId?: string }>();
  const online = useOnline();
  const clinics = useAvailableClinics();

  if (!clinics.data) {
    if (clinics.isError) return <ErrorState error={clinics.error} onRetry={clinics.refetch} />;
    return online ? null : <OfflineState />;
  }
  if (clinics.data.length === 0) return <Redirect href="/sharing" />;

  return (
    <NewShareProvider clinics={clinics.data} recordId={recordId}>
      {/* An iPhone sheet leaves a dark strip behind the status bar. */}
      {Platform.OS === 'ios' ? <StatusBar style="light" /> : null}
      <Stack screenOptions={stackHeader(lang, colors.frost)}>
        <Stack.Screen name="index" options={{ title: t('pt.newShare'), headerLeft: CloseButton }} />
        <Stack.Screen name="clinic" options={{ title: t('pt.clinic') }} />
        <Stack.Screen name="records" options={{ title: t('share.recordsLabel') }} />
      </Stack>
    </NewShareProvider>
  );
}

// An icon, because the Sinhala and Tamil words for "Cancel" run into the title.
function CloseButton() {
  const { t } = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.cancel')}
      onPress={() => router.back()}
      style={styles.close}>
      <X size={24} color={colors.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
