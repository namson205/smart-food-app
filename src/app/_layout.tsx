import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular';
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';
import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui, TamaguiProvider } from '@tamagui/core';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import { Provider } from 'react-redux';
import { typography } from '../components/AppText';
import { MotionPreferences, useReducedMotion } from '../components/PressFeedback';
import { WebStackTransition } from '../components/WebStackTransition';
import { Action, lightColors, Page, ProfileAvailableContext, StatusCard } from '../components/ui';
import { closeNotebook, openNotebook, store, useSession } from '../store/auth';
import { retryAuthRestore, retryProfile, startAuth } from '../store/authSession';
import { store as authStore } from '../store';

const config = createTamagui({
  ...defaultConfig,
  settings: {
    ...defaultConfig.settings,
    shouldAddPrefersColorThemes: false,
    fastSchemeChange: false,
  },
});

function Routes() {
  const reducedMotion = useReducedMotion();
  const { status, book, userId: notebookUserId, error: notebookError } = useSession();
  const { auth } = useSyncExternalStore(authStore.subscribe, authStore.getState);
  const [notebookAttempt, setNotebookAttempt] = useState(0);
  const userId = auth.session.status === 'signed_in' ? auth.session.userId : null;
  const profile = auth.profile.status === 'ready' ? auth.profile.profile : null;
  const profileResolved = auth.profile.status === 'ready' || auth.profile.status === 'missing';

  useEffect(startAuth, []);
  useEffect(() => {
    if (!userId || !profileResolved) {
      closeNotebook();
      return;
    }
    return openNotebook(userId, profile);
  }, [userId, profile, profileResolved, notebookAttempt]);

  if (auth.session.status === 'restoring' && auth.session.error) return (
    <Page title="foodemon">
      <StatusCard icon="lock" title="Chưa mở được phiên" detail={auth.session.error.message}>
        <Action primary title="Thử lại" onPress={retryAuthRestore} />
      </StatusCard>
    </Page>
  );
  if (userId && auth.profile.status === 'error') return (
    <Page title="foodemon">
      <StatusCard icon="person" title="Chưa tải được hồ sơ" detail={auth.profile.error.message}>
        <Action primary title="Thử lại" onPress={retryProfile} />
      </StatusCard>
    </Page>
  );
  if (userId && profileResolved && status === 'error') return (
    <Page title="foodemon">
      <StatusCard icon="calendar" title="Chưa mở được sổ thực đơn" detail={notebookError ?? 'Hãy kiểm tra kết nối và thử lại.'}>
        <Action primary title="Thử lại" onPress={() => setNotebookAttempt(value => value + 1)} />
      </StatusCard>
    </Page>
  );
  if (auth.session.status === 'restoring' || (!userId && notebookUserId) ||
    (userId && (!profileResolved || status !== 'signed_in' || notebookUserId !== userId))) {
    return <Page title="foodemon"><StatusCard icon="loading" title="Đang mở sổ thực đơn…" /></Page>;
  }
  const signedIn = Boolean(userId);
  const profileAvailable = signedIn && !!book.profile;
  return <ProfileAvailableContext.Provider value={profileAvailable}>
    <Stack screenLayout={Platform.OS === 'web' ? webScreenLayout : undefined}
      screenOptions={{ headerShown: false, animation: reducedMotion ? 'none' : 'slide_from_right',
        contentStyle: { backgroundColor: lightColors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="(auth)/login" /><Stack.Screen name="(auth)/register" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn && !book.profile}><Stack.Screen name="(auth)/onboarding" /></Stack.Protected>
      <Stack.Protected guard={profileAvailable}>
        <Stack.Screen name="(tabs)" /><Stack.Screen name="food/[id]" /><Stack.Screen name="analytics" /><Stack.Screen name="profile" />
      </Stack.Protected>
    </Stack>
  </ProfileAvailableContext.Provider>;
}

function webScreenLayout({ children }: { children: React.ReactElement }) {
  return <WebStackTransition>{children}</WebStackTransition>;
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts([{
    fontFamily: typography.text.fontFamily,
    fontDefinitions: [
      { path: PlusJakartaSans_400Regular, weight: 400 },
      { path: PlusJakartaSans_600SemiBold, weight: 600 },
      { path: PlusJakartaSans_700Bold, weight: 700 },
    ],
  }]);
  if (!fontsLoaded && !fontError) return null;

  return <Provider store={store}><TamaguiProvider config={config} defaultTheme="light">
    <MotionPreferences><StatusBar style="dark" /><Routes /></MotionPreferences>
  </TamaguiProvider></Provider>;
}
