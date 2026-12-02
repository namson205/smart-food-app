import { StyleSheet, View } from 'react-native';
import { AppText as Text } from './AppText';
import Svg, { Circle } from 'react-native-svg';
import { useColors } from './ui';

const size = 76;
const center = size / 2;
const radius = 32;
const circumference = 2 * Math.PI * radius;

export function ProgressRing({ label, progress, color }: {
  label: string;
  color?: string;
  progress: { completed: number; total: number } | null;
}) {
  const colors = useColors();
  const fraction = progress ? progress.completed / progress.total : 0;
  const percent = progress
    ? new Intl.NumberFormat('vi-VN', { style: 'percent', maximumFractionDigits: 1 }).format(Math.floor(fraction * 1000) / 1000)
    : '—';

  return (
    <View style={styles.item}>
      <View style={styles.ring}>
        <Svg width={size} height={size} aria-hidden>
          <Circle cx={center} cy={center} r={radius} fill="none" stroke={colors.line} strokeWidth={6} />
          {fraction > 0 && (
            <Circle cx={center} cy={center} r={radius} fill="none" stroke={color ?? colors.accent} strokeWidth={6}
              strokeLinecap="round" transform={`rotate(-90 ${center} ${center})`}
              strokeDasharray={fraction < 1 ? [circumference, circumference] : undefined}
              strokeDashoffset={circumference * (1 - fraction)} />
          )}
        </Svg>
        <Text style={[styles.percent, { color: colors.ink }]}>{percent}</Text>
      </View>
      <Text style={[styles.label, { color: colors.ink }]}>{label}</Text>
      <Text style={[styles.count, { color: colors.muted }]}>
        {progress ? `${progress.completed}/${progress.total} mốc` : 'Chưa có mốc'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: { flex: 1, alignItems: 'center', gap: 4 },
  ring: { width: size, height: size, alignItems: 'center', justifyContent: 'center' },
  percent: { position: 'absolute', fontSize: 15, fontWeight: '700' },
  label: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  count: { fontSize: 12, textAlign: 'center' },
});
