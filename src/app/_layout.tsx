import { QueryClientProvider } from '@tanstack/react-query';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useSyncExternalStore } from 'react';

import { ToastHost } from '@/components/toast-host';
import { queryClient } from '@/data/query-client';
import { useAccount } from '@/data/use-account';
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
  // If a font fails to load, carry on with the system font rather than stay on the splash screen.
  const ready = (fontsLoaded || fontError !== null) && settingsLoaded && sessionLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Screens />
      <ToastHost />
    </QueryClientProvider>
  );
}

function Screens() {
  const signedIn = useSession((s) => s.signedIn);
  const { data: account } = useAccount();
  const isSetUp = signedIn && Boolean(account?.termsAccepted && account.patientId);
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerTintColor: colors.teal,
        headerTitleStyle: { color: colors.ink },
        contentStyle: { backgroundColor: colors.background },
      }}>
      {/* Signing out removes these screens and everything open in them. */}
      <Stack.Protected guard={isSetUp} redirectTo={signedIn ? 'set-up' : 'sign-in'}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="new-share" options={{ presentation: 'modal' }} />
        <Stack.Screen name="document-type" options={{ presentation: 'modal', headerShown: true }} />
        <Stack.Screen name="upload-many" options={{ presentation: 'modal', headerShown: true }} />
        <Stack.Screen name="family-invite" options={{ presentation: 'modal', headerShown: true }} />
        <Stack.Screen name="doctor-invite" options={{ presentation: 'modal', headerShown: true }} />
        <Stack.Screen name="scan" options={{ presentation: 'fullScreenModal' }} />
        <Stack.Screen name="gallery" />
        <Stack.Screen name="file/[id]" options={{ presentation: 'modal', headerShown: true }} />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !isSetUp} redirectTo={signedIn ? '(tabs)' : 'sign-in'}>
        <Stack.Screen name="set-up" options={{ animation: 'fade' }} />
      </Stack.Protected>
      <Stack.Protected guard={!signedIn} redirectTo={isSetUp ? '(tabs)' : 'set-up'}>
        <Stack.Screen name="sign-in" />
        <Stack.Screen name="sign-up" />
      </Stack.Protected>
    </Stack>
  );
}
