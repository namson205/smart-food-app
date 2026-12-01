import { Image, Pressable, StyleSheet, View } from 'react-native';
import { DAY_OF_WEEK_LABELS } from '../types/models';
import { days } from '../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../utils/nutritionCalculator';
import { AppText as Text } from './AppText';
import { cardShadow, lightColors as colors } from './ui';

function dateInWeek(now: Date, day: number) {
  const date = new Date(now);
  date.setDate(now.getDate() + day - getDayOfWeekFromDate(now));
  return date;
}

export function WeekPicker({ day, onDayChange, now = new Date() }: {
  day: number; onDayChange: (day: number) => void; now?: Date;
}) {
  return <View style={styles.week}>
    {days.map(value => {
      const date = dateInWeek(now, value);
      const selected = value === day;
      return <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected }}
        accessibilityLabel={DAY_OF_WEEK_LABELS[value] + ', ' + date.toLocaleDateString('vi-VN')}
        onPress={() => onDayChange(value)} style={({ pressed }) => [
          styles.day, selected && styles.selectedDay, pressed && styles.pressed,
        ]}>
        <Text style={styles.weekday}>{value === 8 ? 'CN' : 'T' + value}</Text>
        <Text style={styles.date}>{date.getDate()}</Text>
      </Pressable>;
    })}
  </View>;
}

export function ScheduleOverview({ day, onDayChange, calories, target }: {
  day: number; onDayChange: (day: number) => void; calories: number; target: number;
}) {
  const now = new Date();
  const selectedDate = dateInWeek(now, day);
  const progress = target > 0 ? Math.min(100, calories / target * 100) : 0;
  return <>
    <WeekPicker day={day} onDayChange={onDayChange} now={now} />
    <View style={styles.summary}>
      <View style={styles.summaryText}>
        <Text style={styles.dayLabel}>{DAY_OF_WEEK_LABELS[day]} · Tháng {selectedDate.getMonth() + 1}</Text>
        <Text style={styles.total}>{calories.toLocaleString('vi-VN')}<Text style={styles.unit}> kcal</Text></Text>
        {target > 0 && <>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${progress}%`, backgroundColor: calories > target ? colors.error : colors.accent }]} />
          </View>
          <Text style={styles.target}>Mục tiêu {formatCalories(target)}</Text>
        </>}
      </View>
      <View style={styles.cover}>
        <Image accessible={false} resizeMode="cover" source={require('../../assets/bun-thit-nuong.jpg')} style={styles.photo} />
      </View>
    </View>
  </>;
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row', backgroundColor: colors.tint, padding: 4, borderRadius: 18 },
  day: { flex: 1, minWidth: 0, minHeight: 56, borderRadius: 14, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 3 },
  selectedDay: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.ink },
  pressed: { opacity: 0.78 },
  weekday: { fontSize: 11, fontWeight: '600', color: colors.muted },
  date: { fontSize: 17, fontWeight: '700', color: colors.ink, fontVariant: ['tabular-nums'] },
  summary: { flexDirection: 'row', backgroundColor: colors.card, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, boxShadow: cardShadow },
  summaryText: { flex: 1, minWidth: 0, padding: 16, justifyContent: 'center', gap: 6 },
  dayLabel: { fontSize: 13, fontWeight: '600', color: colors.ink },
  total: { color: colors.ink, fontSize: 32, fontWeight: '700', fontVariant: ['tabular-nums'] },
  unit: { fontSize: 15, fontWeight: '600' },
  track: { height: 5, backgroundColor: colors.tint, borderRadius: 3, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 3 },
  target: { fontSize: 12, color: colors.muted },
  cover: { width: '33%', maxWidth: 200, minHeight: 130, overflow: 'hidden', borderTopRightRadius: 20, borderBottomRightRadius: 20 },
  photo: { width: '100%', height: '100%', position: 'absolute' },
});
