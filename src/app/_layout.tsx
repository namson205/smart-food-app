import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui, TamaguiProvider } from '@tamagui/core';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState, useSyncExternalStore } from 'react';
import { Provider } from 'react-redux';
import { Action, Page, ProfileAvailableContext } from '../components/ui';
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
    <Page title="Chưa mở được phiên" subtitle={auth.session.error.message}>
      <Action title="Thử lại" onPress={retryAuthRestore} />
    </Page>
  );
  if (userId && auth.profile.status === 'error') return (
    <Page title="Chưa tải được hồ sơ" subtitle={auth.profile.error.message}>
      <Action title="Thử lại" onPress={retryProfile} />
    </Page>
  );
  if (userId && profileResolved && status === 'error') return (
    <Page title="Chưa mở được sổ thực đơn" subtitle={notebookError ?? "Hãy kiểm tra kết nối và thử lại."}>
      <Action title="Thử lại" onPress={() => setNotebookAttempt(value => value + 1)} />
    </Page>
  );
  if (auth.session.status === 'restoring' || (!userId && notebookUserId) ||
    (userId && (!profileResolved || status !== 'signed_in' || notebookUserId !== userId))) {
    return <Page title="SmartFood" subtitle="Đang mở sổ thực đơn…" />;
  }
  const signedIn = Boolean(userId);
  const profileAvailable = signedIn && !!book.profile;
  return <ProfileAvailableContext.Provider value={profileAvailable}>
    <Stack screenOptions={{ headerShown: false }}>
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

export default function RootLayout() {
  return <Provider store={store}><TamaguiProvider config={config} defaultTheme="light">
    <StatusBar style="dark" /><Routes />
  </TamaguiProvider></Provider>;
}
