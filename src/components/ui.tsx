import { View as TamaguiView } from '@tamagui/core';
import { createContext, useContext, useRef, useState, type ComponentProps, type PropsWithChildren, type ReactElement } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { AppText as Text, typography } from './AppText';
import { PressFeedback } from './PressFeedback';
import { AuthIcon } from './auth/AuthIcon';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

export const sage = { background: '#E4EFE7', ink: '#172D23', muted: '#455F50', leaf: '#246043', lime: '#D3EAB9' };

export const lightColors = {
  background: sage.background,
  card: '#FFFFFF',
  tint: '#EFF4FA',
  ink: '#000000',
  accent: '#1956A2',
  muted: '#424242',
  line: '#D7DEE7',
  error: '#A3352B',
};
export const cardShadow = '0px 3px 12px rgba(24, 39, 58, 0.08)';
export function useColors() { return lightColors; }

export function Label({ children, kind = 'body' }: PropsWithChildren<{ kind?: 'body' | 'title' | 'heading' | 'muted' | 'error' }>) {
  const colors = useColors();
  const color = kind === 'error' ? colors.error : kind === 'muted' ? colors.muted : colors.ink;
  return <Text style={[styles[kind], { color }]} accessibilityRole={kind === 'error' ? 'alert' : kind === 'title' || kind === 'heading' ? 'header' : undefined}>{children}</Text>;
}

export const ProfileAvailableContext = createContext(false);

export function Page({ title, subtitle, back, footer, children, mint }: PropsWithChildren<{
  title: string; subtitle?: string; back?: boolean; footer?: ReactElement; mint?: boolean;
}>) {
  const colors = useColors();
  const profileAvailable = useContext(ProfileAvailableContext);
  const goBack = () => router.canGoBack() ? router.back() : router.replace('/dashboard');
  return <SafeAreaView edges={['top', 'left', 'right', 'bottom']} style={{ flex: 1, backgroundColor: colors.background }}>
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : Platform.OS === 'android' && footer ? 'height' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.page}>
        {back && !mint && <Action title="‹  Quay lại" compact onPress={goBack} />}
        <View style={styles.pageHeading}>
          <View style={[styles.pageHeadingText, (profileAvailable || (mint && back)) && styles.headingWithProfile]}>
            <Label kind="title">{title}</Label>{subtitle && <Label kind="muted">{subtitle}</Label>}
          </View>
          {mint && back && <View style={styles.backAction}><Action compact title="Quay lại" icon={<AuthIcon name="back" color={sage.ink} />} onPress={goBack} /></View>}
          {profileAvailable && <View style={styles.profileAction}><Action compact title="Mở hồ sơ"
            icon={<AuthIcon name="person" color={sage.ink} />}
            onPress={() => router.navigate('/profile')} /></View>}
        </View>
        {children}
      </ScrollView>
      {footer && <View style={styles.pageFooter}>{footer}</View>}
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

export function Card({ children, tinted, accent }: PropsWithChildren<{ tinted?: boolean; accent?: string }>) {
  const c = useColors();
  return <TamaguiView style={[styles.card, {
    backgroundColor: c.card,
    borderTopColor: c.line,
    borderRightColor: c.line,
    borderBottomColor: c.line,
    borderLeftColor: accent ?? (tinted ? c.muted : c.line),
    borderLeftWidth: accent ? 4 : tinted ? 2 : StyleSheet.hairlineWidth,
  }]}>{children}</TamaguiView>;
}

export function Row({ children }: PropsWithChildren) { return <View style={styles.row}>{children}</View>; }

export function StatusCard({ title, detail, icon, children }: PropsWithChildren<{
  title: string; detail?: string; icon: ComponentProps<typeof AuthIcon>['name'] | 'loading';
}>) {
  return <Card>
    <View style={styles.statusBody} accessibilityLiveRegion="polite">
      <View style={styles.statusIcon}>{icon === 'loading'
        ? <ActivityIndicator color={lightColors.accent} />
        : <AuthIcon name={icon} size={25} color={lightColors.accent} />}</View>
      <Label kind="heading">{title}</Label>
      {detail && <Label kind="muted">{detail}</Label>}
    </View>
    {children}
  </Card>;
}

export function MetricGrid({ items }: { items: { label: string; value: string }[] }) {
  return <View style={styles.metrics}>{items.map(item =>
    <View key={item.label} style={[styles.metric, items.length === 4 && styles.pairedMetric]}>
      <Text style={styles.metricValue}>{item.value}</Text><Label kind="muted">{item.label}</Label>
    </View>)}</View>;
}

export function Action({ title, onPress, primary, disabled, compact, selected, icon }: {
  title: string; onPress: () => void | Promise<void>; primary?: boolean; disabled?: boolean; compact?: boolean; selected?: boolean; icon?: ReactElement;
}) {
  const lock = useRef(false);
  const filled = primary || selected;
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
  return <View style={[styles.buttonContainer, compact && styles.compactContainer]}>
    <PressFeedback accessibilityRole="button" accessibilityLabel={icon ? title : undefined} accessibilityState={{ selected, disabled: disabled || busy, busy }}
      disabled={disabled || busy} onPress={press} style={({ pressed }) => [
        styles.button, compact && styles.compactButton, icon && styles.iconButton, filled && styles.filledButton,
        pressed && (filled ? styles.filledPressed : styles.pressedButton),
        (disabled || busy) && styles.disabledButton,
      ]}>
      {busy && <ActivityIndicator size="small" color={filled ? '#FFFFFF' : sage.leaf} />}
      {icon ? (!busy && icon) : <Text style={[
        styles.buttonLabel, compact && styles.compactLabel,
        filled && styles.filledLabel,
      ]}>{title}</Text>}
    </PressFeedback>
    {!!error && <Label kind="error">{error}</Label>}
  </View>;
}

export function Field({ label, error, style, ...props }: TextInputProps & { label: string; error?: string }) {
  const c = useColors();
  return <View style={styles.header}><Label>{label}</Label><TextInput {...props} accessibilityLabel={label}
    placeholderTextColor={c.muted} style={[typography.text, styles.input, { backgroundColor: c.card, color: c.ink, borderColor: error ? c.error : c.line }, style]} />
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
  pageFooter: { width: '100%', maxWidth: 700, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 6, paddingBottom: 8 },
  header: { gap: 6 },
  statusBody: { gap: 8, paddingVertical: 5 },
  statusIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: lightColors.tint, alignItems: 'center', justifyContent: 'center', marginBottom: 3 },
  pageHeading: { justifyContent: 'center' },
  pageHeadingText: { alignItems: 'center', gap: 6 },
  headingWithProfile: { minHeight: 44, paddingHorizontal: 52, justifyContent: 'center' },
  profileAction: { position: 'absolute', right: 0, top: 0 },
  backAction: { position: 'absolute', left: 0, top: 0 },
  card: { borderTopWidth: StyleSheet.hairlineWidth, borderRightWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth, borderRadius: 14, padding: 16, gap: 10, boxShadow: cardShadow },
  row: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 7 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metric: { flexGrow: 1, flexBasis: 68, minWidth: 0, gap: 3, padding: 10, backgroundColor: '#F5F7F9', borderRadius: 12 },
  pairedMetric: { flexBasis: '45%' },
  metricValue: { color: lightColors.ink, fontSize: 18, lineHeight: 24, fontWeight: '700', fontVariant: ['tabular-nums'] },
  title: { fontSize: 29, fontWeight: '700', textAlign: 'center' }, heading: { fontSize: 19, fontWeight: '600' },
  body: { fontSize: 16, lineHeight: 23 }, muted: { fontSize: 14, lineHeight: 21 }, error: { fontSize: 14, lineHeight: 20 },
  buttonContainer: { maxWidth: '100%' },
  compactContainer: { alignSelf: 'flex-start' },
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    minHeight: 48, minWidth: 44, paddingHorizontal: 18, paddingVertical: 11,
    borderRadius: 14, borderWidth: 1, borderColor: '#A9BFB0', backgroundColor: lightColors.card,
  },
  compactButton: { minHeight: 44, paddingHorizontal: 13, paddingVertical: 8, borderRadius: 22 },
  filledButton: { backgroundColor: sage.ink, borderColor: sage.ink },
  filledLabel: { color: '#FFFFFF', fontWeight: '700' },
  iconButton: { width: 44, height: 44, minHeight: 44, paddingHorizontal: 0, paddingVertical: 0, borderRadius: 22 },
  pressedButton: { backgroundColor: sage.background, borderColor: sage.leaf },
  filledPressed: { backgroundColor: sage.leaf, borderColor: sage.leaf },
  disabledButton: { opacity: 0.6, boxShadow: 'none' },
  buttonLabel: { flexShrink: 1, textAlign: 'center', fontSize: 15, lineHeight: 21, fontWeight: '600', color: sage.ink },
  compactLabel: { fontSize: 14, lineHeight: 20 },
  input: { borderWidth: 1, borderRadius: 9, minHeight: 46, paddingHorizontal: 12, paddingVertical: 9, fontSize: 16 },
});
