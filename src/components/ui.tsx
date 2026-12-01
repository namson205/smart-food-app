import { View as TamaguiView } from '@tamagui/core';
import { useRef, useState, type PropsWithChildren, type ReactElement } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useColorScheme, View, type TextInputProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

const light = { background: '#f6f7f1', card: '#ffffff', ink: '#20382a', muted: '#58665c', line: '#d5dfd2', accent: '#265a3b', onAccent: '#ffffff', tint: '#e2eedc', error: '#a3352b' };
const dark = { background: '#17221b', card: '#223027', ink: '#f2f6ec', muted: '#bfccbc', line: '#445348', accent: '#acd6a4', onAccent: '#193521', tint: '#354a38', error: '#ffada5' };
export function useColors() { return useColorScheme() === 'dark' ? dark : light; }

export function Label({ children, kind = 'body' }: PropsWithChildren<{ kind?: 'body' | 'title' | 'heading' | 'muted' | 'error' }>) {
  const colors = useColors();
  const color = kind === 'error' ? colors.error : kind === 'muted' ? colors.muted : colors.ink;
  return <Text style={[styles[kind], { color }]} accessibilityRole={kind === 'error' ? 'alert' : kind === 'title' || kind === 'heading' ? 'header' : undefined}>{children}</Text>;
}

export function Page({ title, subtitle, back, headerAction, children }: PropsWithChildren<{
  title: string; subtitle?: string; back?: boolean; headerAction?: ReactElement;
}>) {
  const colors = useColors();
  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        {back && <Action title="‹  Quay lại" compact onPress={() => router.canGoBack() ? router.back() : router.replace('/dashboard')} />}
        <View style={styles.pageHeading}>
          <View style={styles.pageHeadingText}>
            <Label kind="title">{title}</Label>{subtitle && <Label kind="muted">{subtitle}</Label>}
          </View>
          {headerAction}
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function Card({ children, tinted, accent }: PropsWithChildren<{ tinted?: boolean; accent?: string }>) {
  const c = useColors();
  return <TamaguiView style={[styles.card, {
    backgroundColor: tinted ? c.tint : c.card,
    borderTopColor: c.line,
    borderRightColor: c.line,
    borderBottomColor: c.line,
    borderLeftColor: accent ?? c.line,
    borderLeftWidth: accent ? 4 : StyleSheet.hairlineWidth,
  }]}>{children}</TamaguiView>;
}

export function Row({ children }: PropsWithChildren) { return <View style={styles.row}>{children}</View>; }

export function Action({ title, onPress, primary, disabled, compact, selected, icon }: {
  title: string; onPress: () => void | Promise<void>; primary?: boolean; disabled?: boolean; compact?: boolean; selected?: boolean; icon?: ReactElement;
}) {
  const c = useColors();
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function press() {
    if (lock.current) return;
    lock.current = true;
    setError('');
    try {
      const result = onPress();
      if (result) { setBusy(true); await result; }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Thao tác thất bại. Vui lòng thử lại.');
    } finally { lock.current = false; setBusy(false); }
  }
  return <View style={compact ? { alignSelf: 'flex-start', maxWidth: '100%' } : undefined}>
    <Pressable accessibilityRole="button" accessibilityLabel={icon ? title : undefined} accessibilityState={{ selected, disabled: disabled || busy, busy }}
      disabled={disabled || busy} onPress={press} style={({ pressed }) => [styles.button, {
        backgroundColor: primary || selected ? c.accent : c.card, borderColor: primary || selected ? c.accent : c.line,
        opacity: pressed || disabled || busy ? 0.65 : 1,
      }, icon && styles.iconButton]}>
      {busy && <ActivityIndicator size="small" color={primary || selected ? c.onAccent : c.accent} />}
      {icon ? (!busy && icon) : <Text style={{ color: primary || selected ? c.onAccent : c.accent, fontWeight: '600', fontSize: 15 }}>{title}</Text>}
    </Pressable>
    {!!error && <Label kind="error">{error}</Label>}
  </View>;
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return <View style={styles.header}><Label>{label}</Label><TextInput {...props} accessibilityLabel={label}
    placeholderTextColor={c.muted} style={[styles.input, { backgroundColor: c.card, color: c.ink, borderColor: error ? c.error : c.line }]} />
    {!!error && <Label kind="error">{error}</Label>}</View>;
}

export function Meter({ value }: { value: number }) {
  const c = useColors();
  return <View style={{ height: 8, borderRadius: 4, backgroundColor: c.line, overflow: 'hidden' }}>
    <View style={{ width: `${Math.max(0, Math.min(100, value))}%`, height: '100%', backgroundColor: c.accent }} />
  </View>;
}

const styles = StyleSheet.create({
  page: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 32, gap: 14 },
  header: { gap: 6 },
  pageHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  pageHeadingText: { flex: 1, minWidth: 0, gap: 6 },
  card: { borderTopWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 16, gap: 10 },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  title: { fontSize: 29, fontWeight: '700' }, heading: { fontSize: 19, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23 }, muted: { fontSize: 14, lineHeight: 21 }, error: { fontSize: 14, lineHeight: 20 },
  button: { borderRadius: 9, borderWidth: 1, paddingVertical: 9, paddingHorizontal: 13, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  iconButton: { minWidth: 44, paddingHorizontal: 8 },
  input: { borderWidth: 1, borderRadius: 9, minHeight: 46, paddingHorizontal: 12, paddingVertical: 9, fontSize: 16 },
});
