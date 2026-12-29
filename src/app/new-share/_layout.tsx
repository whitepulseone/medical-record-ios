import { useQuery } from '@tanstack/react-query';
import { Redirect, router, Stack, useGlobalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet } from 'react-native';

import { ErrorState, OfflineState } from '@/components/message-state';
import { useOnline } from '@/data/online';
import { repository } from '@/data/repository';
import { useAvailableClinics } from '@/data/use-sharing';
import { NewShareProvider } from '@/state/new-share';
import { useT } from '@/state/settings';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

export default function NewShareLayout() {
  const { t, lang } = useT();
  const { recordId, mode } = useGlobalSearchParams<{ recordId?: string; mode?: 'package' }>();
  // Read once: the pages inside the sheet have their own addresses, without `mode`.
  const [isPackage] = useState(mode === 'package');
  const online = useOnline();
  const available = useAvailableClinics();
  // A package can go to any clinic, also one the patient already shares with.
  const all = useQuery({ queryKey: ['clinics'], queryFn: repository.getClinics, enabled: isPackage });
  const clinics = isPackage ? { ...all, refetch: () => all.refetch() } : available;

  if (!clinics.data) {
    if (clinics.isError) return <ErrorState error={clinics.error} onRetry={clinics.refetch} />;
    return online ? null : <OfflineState />;
  }
  if (clinics.data.length === 0) return <Redirect href="/sharing" />;

  return (
    <NewShareProvider isPackage={isPackage} clinics={clinics.data} recordId={recordId}>
      {/* An iPhone sheet leaves a dark strip behind the status bar. */}
      {Platform.OS === 'ios' ? <StatusBar style="light" /> : null}
      <Stack screenOptions={stackHeader(lang, colors.frost)}>
        <Stack.Screen name="index" options={{ title: t(isPackage ? 'share.package' : 'pt.newShare'), headerLeft: CloseButton }} />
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
