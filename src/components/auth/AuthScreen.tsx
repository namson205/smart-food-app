import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Image, Keyboard, StyleSheet, TextInput, View } from 'react-native';
import { signIn, signUp } from '../../services/authService';
import { Action, Card, Label, Page, StatusCard, lightColors as colors } from '../ui';
import { AuthField } from './AuthField';
import { AuthIcon } from './AuthIcon';

type FieldErrors = Partial<Record<'email' | 'password' | 'repeat' | 'submit', string>>;

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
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

  if (confirmation) return <Page title="Xác nhận email">
    <StatusCard icon="email" title="Kiểm tra hộp thư" detail={`Mở thư tại ${email.trim()} để xác nhận tài khoản, rồi quay lại đăng nhập.`}>
      <Action primary title="Quay lại đăng nhập" onPress={() => router.replace('/login')} />
    </StatusCard>
  </Page>;

  return <Page title={register ? 'Tạo tài khoản' : 'Đăng nhập'}>
    <View style={styles.brand}>
      <View style={styles.brandText}><AuthIcon name="bowl" color={colors.accent} size={24} />
        <Label kind="heading">SmartFood</Label><Label kind="muted">Món Việt và thực đơn của bạn</Label>
      </View>
      <Image accessible={false} source={require('../../../assets/bun-thit-nuong.jpg')} resizeMode="cover" style={styles.photo} />
    </View>
    <Card>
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
      {!!errors.submit && <Label kind="error">{errors.submit}</Label>}
      <Action primary disabled={busy} title={register ? 'Tạo tài khoản' : 'Đăng nhập'} onPress={submit} />
      <Action disabled={busy} title={register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'} onPress={() => router.replace(register ? '/login' : '/register')} />
    </Card>
  </Page>;
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', borderRadius: 20, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, backgroundColor: colors.card },
  brandText: { flex: 1, minWidth: 0, padding: 16, justifyContent: 'center', gap: 4 },
  photo: { width: '42%', height: 'auto', minHeight: 112, alignSelf: 'stretch' },
});
