import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';

import { ToastHost } from '@/components/toast-host';
import { queryClient } from '@/data/query-client';
import { useSession } from '@/state/session';
import { useSettings } from '@/state/settings';
import { colors } from '@/theme';
import { fontFiles } from '@/theme/fonts';

SplashScreen.preventAutoHideAsync();

/** True once a store's saved values have been read, so the app never flashes the wrong language or screen. */
function useLoaded({ persist }: typeof useSettings | typeof useSession) {
  return useSyncExternalStore(persist.onFinishHydration, persist.hasHydrated);
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(fontFiles);
  const settingsLoaded = useLoaded(useSettings);
  const sessionLoaded = useLoaded(useSession);
  const signedIn = useSession((s) => s.signedIn);
  // If a font fails to load, carry on with the system font rather than stay on the splash screen.
  const ready = (fontsLoaded || fontError !== null) && settingsLoaded && sessionLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          headerTintColor: colors.teal,
          headerTitleStyle: { color: colors.ink },
          contentStyle: { backgroundColor: colors.background },
        }}>
        {/* Signing out removes these screens and everything open in them. */}
        <Stack.Protected guard={signedIn} redirectTo="sign-in">
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="new-share" options={{ presentation: 'modal' }} />
          <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
          <Stack.Screen name="gallery" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn} redirectTo="(tabs)">
          <Stack.Screen name="sign-in" />
        </Stack.Protected>
      </Stack>
      <ToastHost />
    </QueryClientProvider>
  );
}
