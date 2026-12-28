import { Stack } from 'expo-router';

import { useT } from '@/state/settings';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

// The brackets in the folder name give Overview and Timeline their own copy of these pages,
// so the tab bar stays and Back returns to the tab the page was opened from.
export const unstable_settings = { anchor: 'index', timeline: { anchor: 'timeline' } };

export default function RecordsLayout({ segment }: { segment: string }) {
  const { t, lang } = useT();
  const isTimeline = segment === '(timeline)';
  return (
    <Stack screenOptions={stackHeader(lang, colors.background)}>
      {/* The title is not shown here, but VoiceOver reads it on the record page's back button. */}
      <Stack.Screen
        name={isTimeline ? 'timeline' : 'index'}
        options={{ title: t(isTimeline ? 'nav.timeline' : 'nav.overview'), headerShown: false }}
      />
      <Stack.Screen name="record/[id]" options={{ title: '' }} />
      <Stack.Screen name="notifications" options={{ title: '' }} />
      <Stack.Screen name="readings" options={{ title: '' }} />
    </Stack>
  );
}
