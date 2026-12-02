import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText as Text, typography } from '../AppText';
import { AuthIcon } from './AuthIcon';

type Props = TextInputProps & {
  label: string;
  error?: string;
  password?: boolean;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

export function AuthField({ label, error, password, inputRef, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.box, focused && styles.focused, !!error && styles.invalid]}>
        <AuthIcon name={password ? 'lock' : 'email'} color="#47745D" />
        <TextInput {...props} ref={inputRef} accessibilityLabel={label} aria-invalid={!!error}
          style={[typography.text, styles.input]} autoCapitalize="none" autoCorrect={false}
          secureTextEntry={!!password && !visible} placeholderTextColor="#65766B"
          underlineColorAndroid="transparent" selectionColor="#176345"
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
        {password && (
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ẩn ' + label.toLowerCase() : 'Hiện ' + label.toLowerCase()}
            onPress={() => setVisible(!visible)} style={styles.toggle}>
            <AuthIcon name={visible ? 'eyeOff' : 'eye'} color="#52675A" />
          </Pressable>
        )}
      </View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 7 },
  label: { color: '#233D2E', fontSize: 14, fontWeight: '600' },
  box: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingLeft: 15, gap: 11, backgroundColor: '#FBFCFA', borderWidth: 1, borderColor: '#B9C9BD', borderRadius: 12 },
  focused: { borderColor: '#176345', backgroundColor: '#FFFFFF' },
  invalid: { borderColor: '#97392C' },
  input: { flex: 1, minWidth: 0, minHeight: 50, color: '#182E25', fontSize: 16, paddingVertical: 10 },
  toggle: { width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#97392c', fontSize: 13, lineHeight: 19 },
});
