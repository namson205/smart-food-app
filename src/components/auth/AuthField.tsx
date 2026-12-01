import { useState, type ComponentRef, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText as Text, typography } from '../AppText';
import { useColors } from '../ui';
import { AuthIcon } from './AuthIcon';

type Props = TextInputProps & {
  label: string;
  error?: string;
  password?: boolean;
  inputRef?: Ref<ComponentRef<typeof TextInput>>;
};

export function AuthField({ label, error, password, inputRef, ...props }: Props) {
  const colors = useColors();
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
      <View style={[styles.box, { backgroundColor: colors.card, borderColor: error ? colors.error : focused ? colors.accent : colors.line }]}>
        <AuthIcon name={password ? 'lock' : 'email'} color={colors.muted} />
        <TextInput {...props} ref={inputRef} accessibilityLabel={label} aria-invalid={!!error}
          style={[typography.text, styles.input, { color: colors.ink }]} autoCapitalize="none" autoCorrect={false}
          secureTextEntry={!!password && !visible} placeholderTextColor={colors.muted}
          underlineColorAndroid="transparent" selectionColor={colors.accent}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} />
        {password && (
          <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ẩn ' + label.toLowerCase() : 'Hiện ' + label.toLowerCase()}
            onPress={() => setVisible(!visible)} style={styles.toggle}>
            <AuthIcon name={visible ? 'eyeOff' : 'eye'} color={colors.muted} />
          </Pressable>
        )}
      </View>
      {!!error && <Text accessibilityRole="alert" style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  field: { gap: 7 },
  label: { fontSize: 14, fontWeight: '600' },
  box: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingLeft: 15, gap: 11, backgroundColor: '#fff', borderWidth: 1, borderColor: '#c8d0c5', borderRadius: 12 },
  input: { flex: 1, minWidth: 0, minHeight: 50, fontSize: 16, paddingVertical: 10 },
  toggle: { width: 44, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  error: { color: '#97392c', fontSize: 13, lineHeight: 19 },
});
