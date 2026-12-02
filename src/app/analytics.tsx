import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppText as Text } from '../components/AppText';
import { Action, Card, Label, Page, Row, useColors } from '../components/ui';
import { useSession } from '../store/auth';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../types/models';
import { dayMeals, days, mealCalories, nutritionForDay, weekForDate } from '../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../utils/nutritionCalculator';

const periods = ['Ngày', 'Tuần'] as const;
const chartHeight = 176;
const calorieNumber = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });

function describeDifference(calories: number, target: number) {
  const difference = Math.round(calories) - Math.round(target);
  if (difference === 0) return 'Bằng mục tiêu';
  return `${difference > 0 ? 'Vượt' : 'Thấp hơn'} mục tiêu ${formatCalories(Math.abs(difference))}`;
}

export default function Analytics() {
  const { book } = useSession();
  const colors = useColors();
  const now = new Date();
  const today = getDayOfWeekFromDate(now);
  const week = weekForDate(book.week, today, now);
  const [period, setPeriod] = useState<typeof periods[number]>('Tuần');
  const [selectedDay, setSelectedDay] = useState(today);
  const weekly = period === 'Tuần';
  const profile = book.profile;
  const target = profile?.daily_calorie_target ?? 0;
  const daily = days.map(day => ({
    day,
    ...nutritionForDay(week, day, book.foods),
    hasMeals: Object.keys(dayMeals(week, day, book.foods)).length > 0,
  }));
  const planned = daily.filter(item => item.hasMeals && (weekly || item.day === today));
  const totals = planned.reduce((sum, item) => ({
    calories: sum.calories + item.calories,
    protein: sum.protein + item.protein,
    carbs: sum.carbs + item.carbs,
    fat: sum.fat + item.fat,
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const todayMeals = dayMeals(week, today, book.foods);
  const selected = daily.find(item => item.day === selectedDay);
  const chartFloor = Math.floor(Math.min(target / 2, ...daily.filter(item => item.hasMeals).map(item => item.calories / 2)) / 100) * 100;
  const chartCeiling = Math.max(1, target, ...daily.map(item => item.calories)) * 1.05;
  const chartBarHeight = (calories: number) =>
    chartHeight * Math.max(0, calories - chartFloor) / (chartCeiling - chartFloor);
  const goal = profile && profile.goal_type !== 'MAINTAIN'
    ? `${profile.goal_type === 'GAIN' ? 'Tăng' : 'Giảm'} ${Math.abs(profile.target_weight_change).toLocaleString('vi-VN')} kg · ${profile.target_weeks} tuần`
    : profile && 'Duy trì cân nặng';
  const averageCalories = planned.length ? totals.calories / planned.length : 0;
  const macros = [
    { label: 'Tinh bột', grams: totals.carbs, kcalPerGram: 4, color: '#e3ae43' },
    { label: 'Đạm', grams: totals.protein, kcalPerGram: 4, color: '#4e9870' },
    { label: 'Chất béo', grams: totals.fat, kcalPerGram: 9, color: '#5789ba' },
  ].map(macro => ({ ...macro, energy: macro.grams * macro.kcalPerGram }));
  const macroEnergy = macros.reduce((sum, macro) => sum + macro.energy, 0);
  const leadingMacro = macros.reduce((largest, macro) => macro.energy > largest.energy ? macro : largest);
  const macroNote = target > 0 && Math.round(averageCalories) > Math.round(target)
    ? 'Thực đơn vượt mục tiêu kcal. Thử xem lại khẩu phần hoặc đổi món trong thực đơn.'
    : `${leadingMacro.label} chiếm tỷ lệ năng lượng cao nhất trong thực đơn.`;

  return <Page back title="Thống kê dinh dưỡng" subtitle="Ước tính theo thực đơn đang áp dụng">
    <Row>{periods.map(option => <Action compact key={option} selected={option === period}
      title={option} onPress={() => setPeriod(option)} />)}</Row>
    <Card>
      <View style={styles.summaryHeader}>
        <Label kind="muted">{weekly ? 'Trung bình tuần này' : 'Kcal hôm nay'}</Label>
        {goal && <Text style={[styles.goalBadge, { backgroundColor: colors.tint, color: colors.ink }]}>{goal}</Text>}
      </View>
      {planned.length > 0 ? <>
        <View style={styles.summaryValue}>
          <Text style={[styles.calorieNumber, { color: colors.ink }]}>{calorieNumber.format(averageCalories)}</Text>
          <Label kind="muted">{weekly ? 'kcal / ngày' : 'kcal'}</Label>
        </View>
        {target > 0 && <Label kind={Math.round(averageCalories) > Math.round(target) ? 'error' : 'muted'}>
          {describeDifference(averageCalories, target)}{weekly && Math.round(averageCalories) !== Math.round(target) ? '/ngày' : ''}
          {weekly && planned.length < 7 ? ` · Tính trên ${planned.length} ngày có món` : ''}
        </Label>}
        {target <= 0 && weekly && planned.length < 7 && <Label kind="muted">Tính trên {planned.length} ngày có món</Label>}
      </> : <Label>Chưa lên thực đơn {weekly ? 'cho tuần này' : 'hôm nay'}.</Label>}
    </Card>

    {weekly ? <Card>
      <Label kind="heading">Năng lượng theo ngày</Label>
      {target > 0 && <Label kind="muted">Vạch mục tiêu · {formatCalories(target)}</Label>}
      <View style={styles.chart}>
        {target > 0 && <View pointerEvents="none" style={[styles.targetLine, {
          top: chartHeight - chartBarHeight(target), borderColor: colors.muted,
        }]} />}
        {daily.map(item => {
          const active = selectedDay === item.day;
          const overTarget = target > 0 && Math.round(item.calories) > Math.round(target);
          return <Pressable key={item.day} onPress={() => setSelectedDay(item.day)}
            accessibilityRole="button" accessibilityState={{ selected: active }}
            accessibilityLabel={`${DAY_OF_WEEK_LABELS[item.day]}, ${item.hasMeals ? formatCalories(item.calories) : 'chưa lên thực đơn'}`}
            style={[styles.column, active && { backgroundColor: colors.tint }]}>
            <View style={styles.barArea}>
              <View style={[styles.bar, {
                height: Math.max(2, chartBarHeight(item.calories)),
                backgroundColor: item.hasMeals ? (overTarget ? colors.error : colors.accent) : colors.line,
              }]} />
            </View>
            <Text style={[styles.dayLabel, { color: colors.ink, fontWeight: active ? '700' : '400' }]}>
              {item.day === 8 ? 'CN' : `T${item.day}`}
            </Text>
          </Pressable>;
        })}
      </View>
      {chartFloor > 0 && <Label kind="muted">Trục bắt đầu ở {formatCalories(chartFloor)}</Label>}
      {selected && <>
        <Label>{DAY_OF_WEEK_LABELS[selected.day]} · {selected.hasMeals ? formatCalories(selected.calories) : 'Chưa lên thực đơn'}</Label>
        {selected.hasMeals && target > 0 && <Label kind={Math.round(selected.calories) > Math.round(target) ? 'error' : 'muted'}>
          {describeDifference(selected.calories, target)}
        </Label>}
      </>}
    </Card> : <Card>
      <Label kind="heading">Kcal theo bữa</Label>
      {MEAL_TIME_WINDOWS.map(({ slot }) => <View key={slot} style={styles.dataRow}>
        <Label>{MEAL_SLOT_LABELS[slot]}</Label>
        <Label kind="muted">{todayMeals[slot]?.length
          ? formatCalories(mealCalories(week[today]?.[slot] ?? [], book.foods))
          : 'Chưa có món'}</Label>
      </View>)}
    </Card>}

    <Action title={weekly ? `Mở thực đơn ${DAY_OF_WEEK_LABELS[selectedDay].toLocaleLowerCase('vi-VN')}` : 'Mở thực đơn hôm nay'}
      onPress={() => router.navigate({ pathname: '/schedule', params: { day: String(weekly ? selectedDay : today) } })} />

    {planned.length > 0 && <Card>
      <Label kind="heading">{weekly ? 'Tỷ lệ dinh dưỡng (TB ngày)' : 'Tỷ lệ dinh dưỡng hôm nay'}</Label>
      {macroEnergy > 0 ? <>
        <View style={styles.macroBar} aria-hidden>
          {macros.filter(macro => macro.energy > 0).map(macro => <View key={macro.label}
            style={{ flex: macro.energy / macroEnergy, backgroundColor: macro.color }} />)}
        </View>
        {macros.map(macro => <View key={macro.label} style={styles.dataRow}>
          <View style={styles.legend}><View style={[styles.macroDot, { backgroundColor: macro.color }]} /><Label>{macro.label}</Label></View>
          <Text style={[styles.macroValue, { color: colors.ink }]}>{Math.round(macro.grams / planned.length)} g · {Math.round(100 * macro.energy / macroEnergy)}%</Text>
        </View>)}
        <Label kind="muted">{macroNote}</Label>
      </> : <Label kind="muted">Chưa có dữ liệu để tính tỷ lệ năng lượng.</Label>}
    </Card>}
  </Page>;
}

const styles = StyleSheet.create({
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  goalBadge: { fontSize: 12, fontWeight: '700', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5, overflow: 'hidden' },
  summaryValue: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', gap: 7 },
  calorieNumber: { fontSize: 36, fontWeight: '700', fontVariant: ['tabular-nums'] },
  macroBar: { height: 12, flexDirection: 'row', borderRadius: 6, overflow: 'hidden' },
  dataRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, paddingVertical: 4 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  macroValue: { fontSize: 15, fontWeight: '600', fontVariant: ['tabular-nums'] },
  macroDot: { width: 8, height: 8, borderRadius: 4 },
  chart: { flexDirection: 'row', gap: 2, position: 'relative' },
  targetLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1, borderStyle: 'dashed', zIndex: 1 },
  column: { flex: 1, alignItems: 'center', borderRadius: 8 },
  barArea: { height: chartHeight, width: '100%', justifyContent: 'flex-end', alignItems: 'center' },
  bar: { width: '58%', maxWidth: 36, borderTopLeftRadius: 5, borderTopRightRadius: 5 },
  dayLabel: { fontSize: 12, paddingVertical: 8 },
});
