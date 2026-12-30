import { Stack } from 'expo-router';

import { useT } from '@/state/settings';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

// Gives pages opened directly from a link a way back to Profile.
export const unstable_settings = { anchor: 'index' };

export default function ProfileLayout() {
  const { t, lang } = useT();
  return (
    <Stack screenOptions={stackHeader(lang, colors.background)}>
      <Stack.Screen name="index" options={{ title: t('nav.profile'), headerShown: false }} />
      <Stack.Screen name="language" options={{ title: t('common.language') }} />
      <Stack.Screen name="export" options={{ title: t('export.title') }} />
      <Stack.Screen name="export-period" options={{ title: t('export.period') }} />
      <Stack.Screen name="privacy-request" options={{ title: t('privacy.title') }} />
      <Stack.Screen name="link-code" options={{ title: t('prof.linkCodeTitle') }} />
      <Stack.Screen name="appointments" options={{ title: t('appt.title') }} />
      <Stack.Screen name="reminders" options={{ title: t('prof.reminders') }} />
      <Stack.Screen name="family" options={{ title: t('prof.familyIncoming') }} />
    </Stack>
  );
}
