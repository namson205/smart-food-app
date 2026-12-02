import { Image, StyleSheet, View } from 'react-native';
import { PressFeedback } from './PressFeedback';
import { DAY_OF_WEEK_LABELS } from '../types/models';
import { days } from '../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../utils/nutritionCalculator';
import { AppText as Text } from './AppText';
import { cardShadow, lightColors as colors, sage } from './ui';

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
      return <PressFeedback key={value} containerStyle={styles.dayFrame} accessibilityRole="button" accessibilityState={{ selected }}
        accessibilityLabel={DAY_OF_WEEK_LABELS[value] + ', ' + date.toLocaleDateString('vi-VN')}
        onPress={() => onDayChange(value)} style={({ pressed }) => [
          styles.day, selected && styles.selectedDay, pressed && styles.pressed,
        ]}>
        <Text style={[styles.weekday, selected && styles.selectedText]}>{value === 8 ? 'CN' : 'T' + value}</Text>
        <Text style={[styles.date, selected && styles.selectedText]}>{date.getDate()}</Text>
      </PressFeedback>;
    })}
  </View>;
}

export function ScheduleOverview({ dates, enabledDates, selectedDate, onDateChange, calories, target }: {
  dates: Date[]; enabledDates: Date[]; selectedDate: Date; onDateChange: (date: Date) => void; calories: number; target: number;
}) {
  const day = getDayOfWeekFromDate(selectedDate);
  const progress = target > 0 ? Math.min(100, calories / target * 100) : 0;
  return <>
    <View style={styles.week}>
      {dates.map(date => {
        const weekday = getDayOfWeekFromDate(date);
        const disabled = !enabledDates.includes(date);
        const selected = !disabled && date.getTime() === selectedDate.getTime();
        return <PressFeedback key={date.getTime()} containerStyle={styles.dayFrame} disabled={disabled} accessibilityRole="button" accessibilityState={{ selected, disabled }}
          accessibilityLabel={date.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'numeric' })}
          onPress={() => onDateChange(date)} style={({ pressed }) => [
            styles.day, selected && styles.selectedDay, disabled && styles.unavailable, pressed && styles.pressed,
          ]}>
          <Text style={[styles.weekday, selected && styles.selectedText]}>{weekday === 8 ? 'CN' : 'T' + weekday}</Text>
          <Text style={[styles.date, selected && styles.selectedText]}>{date.getDate()}</Text>
        </PressFeedback>;
      })}
    </View>
    <View style={styles.summary}>
      <View style={styles.summaryText}>
        <Text style={styles.dayLabel}>{DAY_OF_WEEK_LABELS[day]} · {selectedDate.toLocaleDateString('vi-VN')}</Text>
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
  week: { flexDirection: 'row', backgroundColor: colors.card, padding: 4, borderRadius: 18 },
  dayFrame: { flex: 1, minWidth: 0 },
  day: { flex: 1, minHeight: 56, borderRadius: 14, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', gap: 3 },
  selectedDay: { backgroundColor: sage.ink },
  selectedText: { color: colors.card },
  unavailable: { opacity: 0.4 },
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
