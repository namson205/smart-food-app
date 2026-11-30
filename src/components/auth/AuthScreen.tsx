import { router } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { Keyboard, TextInput } from 'react-native';
import { signIn, signUp } from '../../services/authService';
import { Action, Card, Label, Page, Row, useColors } from '../ui';
import { AuthField } from './AuthField';
import { AuthIcon } from './AuthIcon';

type FieldErrors = Partial<Record<'email' | 'password' | 'repeat' | 'submit', string>>;

export function AuthScreen({ mode }: { mode: 'login' | 'register' }) {
  const register = mode === 'register';
  const colors = useColors();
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
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Nhập địa chỉ email hợp lệ.';
    if (!password) next.password = 'Nhập mật khẩu của bạn.';
    else if (register && password.length < 6) next.password = 'Mật khẩu cần ít nhất 6 ký tự.';
    if (register && (!repeat || repeat !== password)) next.repeat = 'Nhập lại mật khẩu cho khớp.';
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
      const result = await request({ email: email.trim(), password });
      if (result.status === 'error') {
        setErrors({ submit: result.error.message });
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


  return <Page title="SmartFood" subtitle="Món Việt và thực đơn của bạn">
    <Card>
      <Row><AuthIcon name="bowl" color={colors.accent} /><Label kind="heading">{confirmation ? 'Xác nhận email' : register ? 'Tạo tài khoản' : 'Đăng nhập'}</Label></Row>
      {confirmation ? <>
        <Label>Hãy mở thư tại {email.trim()} để xác nhận tài khoản, rồi quay lại đăng nhập.</Label>
        <Action title="Quay lại đăng nhập" onPress={() => router.replace('/login')} />
      </> : <>
        <AuthField label="Email" inputRef={emailRef} value={email} editable={!busy} placeholder="ban@example.com"
                        onChangeText={value => update('email', value)} error={errors.email} keyboardType="email-address"
                        autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
                      <AuthField label="Mật khẩu" password inputRef={passwordRef} value={password} editable={!busy}
                        placeholder={register ? 'Ít nhất 6 ký tự' : 'Nhập mật khẩu'} onChangeText={value => update('password', value)}
                        error={errors.password} autoComplete={register ? 'new-password' : 'current-password'}
                        returnKeyType={register ? 'next' : 'go'} onSubmitEditing={register ? () => repeatRef.current?.focus() : submit} />
                      {register && <AuthField label="Xác nhận mật khẩu" password inputRef={repeatRef} value={repeat} editable={!busy}
                        placeholder="Nhập lại mật khẩu" onChangeText={value => update('repeat', value)} error={errors.repeat}
                        autoComplete="new-password" returnKeyType="go" onSubmitEditing={submit} />}
        {!!errors.submit && <Label kind="error">{errors.submit}</Label>}
        <Action primary disabled={busy} title={register ? 'Tạo tài khoản' : 'Đăng nhập'} onPress={submit} />
        <Action disabled={busy} title={register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'} onPress={() => router.replace(register ? '/login' : '/register')} />
      </>}
    </Card>
  </Page>;
}
