import { defaultConfig } from '@tamagui/config/v6';
import { createTamagui, TamaguiProvider } from '@tamagui/core';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { Provider } from 'react-redux';
import { Action, Page } from '../components/ui';
import { restoreSession, store, useSession } from '../store/auth';

const config = createTamagui(defaultConfig);

function Routes() {
  const { status, book } = useSession();
  useEffect(() => { void restoreSession(); }, []);
  if (status === 'restoring') return <Page title="SmartFood" subtitle="Đang mở sổ thực đơn…" />;
  if (status === 'error') return <Page title="Chưa mở được phiên" subtitle="Không đọc được dữ liệu xem thử trên máy.">
    <Action title="Thử lại" onPress={restoreSession} />
  </Page>;
  const signedIn = status === 'signed_in';
  return <Stack screenOptions={{ headerShown: false }}>
    <Stack.Screen name="index" />
    <Stack.Protected guard={!signedIn}>
      <Stack.Screen name="(auth)/login" /><Stack.Screen name="(auth)/register" />
    </Stack.Protected>
    <Stack.Protected guard={signedIn && !book.profile}><Stack.Screen name="(auth)/onboarding" /></Stack.Protected>
    <Stack.Protected guard={signedIn && !!book.profile}>
      <Stack.Screen name="(tabs)" /><Stack.Screen name="food/[id]" /><Stack.Screen name="analytics" />
    </Stack.Protected>
  </Stack>;
}

export default function RootLayout() {
  const theme = useColorScheme() === 'dark' ? 'dark' : 'light';
  return <Provider store={store}><TamaguiProvider config={config} defaultTheme={theme}>
    <StatusBar style={theme === 'dark' ? 'light' : 'dark'} /><Routes />
  </TamaguiProvider></Provider>;
}
