import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { AuthCredentials, AuthFailure, AuthResult } from '../types/auth';
import { publishableKey, supabaseConfigError, supabaseUrl } from './supabaseConfig';

class AuthConfigurationError extends Error {}

let client: ReturnType<typeof createClient> | undefined;

export function getAuthClient() {
  if (!supabaseUrl || !publishableKey?.startsWith('sb_publishable_')) {
    throw new AuthConfigurationError(supabaseConfigError);
  }

  client ??= createClient(supabaseUrl, publishableKey, {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  return client.auth;
}

export function watchAuthAppState(auth: ReturnType<typeof getAuthClient>) {
  if (Platform.OS === 'web') return () => {};

  const updateRefresh = (state: string) => {
    if (state === 'active') {
      void auth.startAutoRefresh();
    } else {
      void auth.stopAutoRefresh();
    }
  };

  const subscription = AppState.addEventListener('change', updateRefresh);
  if (AppState.currentState) updateRefresh(AppState.currentState);
  return () => {
    subscription.remove();
    void auth.stopAutoRefresh();
  };
}

export function toAuthFailure(error: unknown): AuthFailure {
  if (error instanceof AuthConfigurationError) {
    return { code: 'configuration', message: supabaseConfigError };
  }

  const { code, name, status } = error && typeof error === 'object'
    ? error as { code?: string; name?: string; status?: number }
    : {};

  if (code === 'invalid_credentials') {
    return { code, message: 'Email hoặc mật khẩu chưa đúng. Hãy kiểm tra và thử lại.' };
  }
  if (code === 'email_not_confirmed') {
    return { code, message: 'Hãy xác nhận email trước khi đăng nhập.' };
  }
  if (status === 429) {
    return { code: 'rate_limited', message: 'Bạn đã gửi quá nhiều yêu cầu. Hãy thử lại sau.' };
  }
  if (code === 'user_already_exists' || code === 'email_exists') {
    return { code: 'email_already_registered', message: 'Email này đã được đăng ký. Hãy đăng nhập hoặc dùng email khác.' };
  }
  if (code === 'email_address_invalid') {
    return { code: 'invalid_email', message: 'Nhập email theo dạng ban@example.com.' };
  }
  if (code === 'weak_password' || name === 'AuthWeakPasswordError') {
    return { code: 'weak_password', message: 'Mật khẩu chưa đủ mạnh. Hãy thử mật khẩu dài hơn, có chữ và số.' };
  }
  if (code === 'validation_failed') {
    return { code: 'invalid_input', message: 'Hãy kiểm tra lại email và yêu cầu về mật khẩu.' };
  }
  if (name === 'AuthRetryableFetchError' || name === 'TypeError' || name === 'AbortError') {
    return { code: 'network', message: 'Không kết nối được. Hãy kiểm tra mạng và thử lại.' };
  }
  return { code: 'unexpected', message: 'Có lỗi xác thực. Hãy thử lại.' };
}

export async function signUp(
  credentials: AuthCredentials,
): Promise<AuthResult<'confirmation_required' | 'signed_in'>> {
  try {
    const { data, error } = await getAuthClient().signUp({
      email: credentials.email.trim(),
      password: credentials.password,
    });
    if (error) throw error;
    return { status: data.session ? 'signed_in' : 'confirmation_required' };
  } catch (error) {
    return { status: 'error', error: toAuthFailure(error) };
  }
}

export async function signIn(credentials: AuthCredentials): Promise<AuthResult<'signed_in'>> {
  try {
    const { data, error } = await getAuthClient().signInWithPassword({
      email: credentials.email.trim(),
      password: credentials.password,
    });
    if (error) throw error;
    if (!data.session) throw new Error('Missing Supabase session');
    return { status: 'signed_in' };
  } catch (error) {
    return { status: 'error', error: toAuthFailure(error) };
  }
}

export async function signOut(): Promise<AuthResult<'signed_out'>> {
  try {
    const { error } = await getAuthClient().signOut({ scope: 'local' });
    if (error) throw error;
    return { status: 'signed_out' };
  } catch (error) {
    return { status: 'error', error: toAuthFailure(error) };
  }
}
