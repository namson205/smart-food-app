import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signIn, signUp } from '../../services/authService';
import { AppText } from '../AppText';
import { lightColors, sage } from '../ui';
import { PressFeedback } from '../PressFeedback';
import { AuthField } from './AuthField';
import { AuthHeader } from './AuthHeader';
import { AuthIcon } from './AuthIcon';

type FieldErrors = Partial<Record<'email' | 'password' | 'repeat' | 'submit', string>>;

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  const { width } = useWindowDimensions();
  const wide = width >= 600;
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [repeat, setRepeat] = useState('');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);
  const [confirmation, setConfirmation] = useState(false);
  const sending = useRef(false);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);
  const repeatRef = useRef<ComponentRef<typeof TextInput>>(null);

  async function submit() {
    if (sending.current) return;
    const next: FieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) next.email = 'Vui lòng nhập email.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) next.email = 'Nhập email theo dạng ban@example.com.';
    if (!password.trim()) next.password = 'Vui lòng nhập mật khẩu.';
    else if (register && password.length < 6) next.password = 'Mật khẩu cần ít nhất 6 ký tự.';
    if (register && !repeat) next.repeat = 'Vui lòng nhập lại mật khẩu.';
    else if (register && repeat !== password) next.repeat = 'Mật khẩu không khớp, vui lòng nhập lại.';
    setErrors(next);
    if (next.email || next.password || next.repeat) {
      const first = next.email ? emailRef : next.password ? passwordRef : repeatRef;
      first.current?.focus();
      return;
    }
    Keyboard.dismiss();
    sending.current = true;
    setBusy(true);
    try {
      const request = register ? signUp : signIn;
      const result = await request({ email: trimmedEmail, password });
      if (result.status === 'error') {
        const { code, message } = result.error;
        if (code === 'email_already_registered' || code === 'invalid_email') {
          setErrors({ email: message });
        } else if (code === 'weak_password') {
          setErrors({ password: message });
        } else {
          setErrors({ submit: message });
        }
      } else if (result.status === 'confirmation_required') {
        setPassword('');
        setRepeat('');
        setConfirmation(true);
      }
    } catch (error) {
      setErrors({ submit: error instanceof Error ? error.message : 'Vui lòng thử lại.' });
    } finally {
      sending.current = false;
      setBusy(false);
    }
  }

  function update(field: 'email' | 'password' | 'repeat', value: string) {
    if (field === 'email') setEmail(value);
    if (field === 'password') setPassword(value);
    if (field === 'repeat') setRepeat(value);
    setErrors(previous => ({ ...previous, [field]: undefined, submit: undefined }));
  }

  const title = confirmation ? 'Xác nhận email' : register ? 'Tạo tài khoản' : 'Đăng nhập';
  return <SafeAreaView style={styles.screen}>
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[styles.page, wide && styles.widePage]}>
        <View style={[styles.panel, wide && styles.widePanel]}>
          <AuthHeader title={title} />
          <View style={[styles.form, wide && styles.wideForm]}>
            {confirmation ? <AppText accessibilityLiveRegion="polite" style={styles.confirmation}>
              Mở thư tại {email.trim()} để xác nhận tài khoản, rồi quay lại đăng nhập.
            </AppText> : <>
              <AuthField label="Email" inputRef={emailRef} value={email} editable={!busy} placeholder="ban@example.com"
                onChangeText={value => update('email', value)} error={errors.email} keyboardType="email-address"
                autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
              <AuthField label="Mật khẩu" password inputRef={passwordRef} value={password} editable={!busy}
                placeholder={register ? 'Ít nhất 6 ký tự' : '••••••••'} onChangeText={value => update('password', value)}
                error={errors.password} autoComplete={register ? 'new-password' : 'current-password'}
                returnKeyType={register ? 'next' : 'go'} onSubmitEditing={register ? () => repeatRef.current?.focus() : submit} />
              {register && <AuthField label="Xác nhận mật khẩu" password inputRef={repeatRef} value={repeat} editable={!busy}
                placeholder="Nhập lại mật khẩu" onChangeText={value => update('repeat', value)} error={errors.repeat}
                autoComplete="off" importantForAutofill="no" returnKeyType="go" onSubmitEditing={submit} />}
              {!!errors.submit && <AppText accessibilityRole="alert" style={styles.error}>{errors.submit}</AppText>}
            </>}
            <PressFeedback accessibilityRole="button" accessibilityState={{ busy, disabled: busy }} disabled={busy}
              onPress={confirmation ? () => router.replace('/login') : submit}
              style={({ pressed }) => [styles.primary, pressed && styles.pressed, busy && styles.busy]}>
              {busy && <ActivityIndicator color="#FFFFFF" size="small" />}
              <AppText style={styles.primaryText}>{confirmation ? 'Quay lại đăng nhập' : title}</AppText>
              {!busy && <AuthIcon name="arrow" size={18} color="#FFFFFF" />}
            </PressFeedback>
          </View>
          {!confirmation && <View style={styles.footer}>
            <AppText style={styles.prompt}>{register ? 'Đã có tài khoản?' : 'Chưa có tài khoản?'}</AppText>
            <Pressable accessibilityRole="link" disabled={busy} onPress={() => router.replace(register ? '/login' : '/register')}
              style={({ pressed }) => [styles.link, pressed && styles.busy]}>
              <AppText style={styles.linkText}>{register ? 'Đăng nhập' : 'Đăng ký'}</AppText>
            </Pressable>
          </View>}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: lightColors.background },
  page: { flexGrow: 1, alignItems: 'center' },
  widePage: { justifyContent: 'center', padding: 32 },
  panel: { width: '100%' },
  widePanel: { maxWidth: 460, backgroundColor: lightColors.card, overflow: 'hidden', borderRadius: 26, borderWidth: 1, borderColor: '#D8E4D8', boxShadow: '0 12px 36px rgba(31, 66, 45, 0.08)' },
  form: { gap: 16, paddingHorizontal: 24, paddingTop: 26, paddingBottom: 24 },
  wideForm: { paddingHorizontal: 36 },
  primary: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', minHeight: 52, marginTop: 4, padding: 12, borderRadius: 14, backgroundColor: sage.ink },
  primaryText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  pressed: { backgroundColor: sage.leaf },
  busy: { opacity: 0.65 },
  footer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, borderTopWidth: 1, borderColor: '#E4ECE4', backgroundColor: '#F8FAF6' },
  prompt: { color: '#46584F', fontSize: 14 },
  link: { justifyContent: 'center', minHeight: 44, paddingHorizontal: 6 },
  linkText: { color: '#176345', fontWeight: '700', fontSize: 14 },
  confirmation: { color: '#40554A', fontSize: 16, lineHeight: 25, textAlign: 'center' },
  error: { color: '#97392C', fontSize: 14, lineHeight: 20 },
});
