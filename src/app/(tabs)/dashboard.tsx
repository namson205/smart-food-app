import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import { ProgressRing } from '../../components/ProgressRing';
import { Action, Card, Label, Page, Row, StatusCard, sage } from '../../components/ui';
import { AppText } from '../../components/AppText';
import { FoodLink } from '../../components/FoodPhoto';
import { useSession } from '../../store/auth';
import { MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../../types/models';
import { getGoalProgress, getTrackedMeals } from '../../utils/goalProgress';
import { dayMeals, weekForDate } from '../../utils/mealPlan';
import { calculateDailyProgress, formatCalories, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

export default function Dashboard() {
  const { book } = useSession();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60_000);
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => {
      clearInterval(timer);
      subscription.remove();
    };
  }, []);
  const profile = book.profile;
  if (!profile) return null;
  const day = getDayOfWeekFromDate(now);
  const meals = dayMeals(weekForDate(book.week, day, now), day, book.foods);
  const trackedMeals = getTrackedMeals(meals, now, book.scheduleAppliedAt, profile.target_weeks);
  const progress = calculateDailyProgress(trackedMeals, profile.daily_calorie_target, profile.tdee, 1, now);
  const milestones = getGoalProgress(now, book.scheduleAppliedAt, profile.target_weeks);
  const planned = Object.values(trackedMeals).flat().reduce((total, { food, servings }) => ({
    calories: total.calories + food.calories * servings,
    carbs: total.carbs + food.carbs * servings,
    protein: total.protein + food.protein * servings,
    fat: total.fat + food.fat * servings,
  }), { calories: 0, carbs: 0, protein: 0, fat: 0 });
  const nutrients = [
    { name: 'Tinh bột', amount: progress.consumedCarbs, total: planned.carbs, color: '#B65B35' },
    { name: 'Đạm', amount: progress.consumedProtein, total: planned.protein, color: '#278783' },
    { name: 'Chất béo', amount: progress.consumedFat, total: planned.fat, color: '#AF821E' },
  ];
  return <Page mint title={'Chào ' + profile.full_name}
    subtitle={now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}>
    <View style={styles.energy}>
      <AppText accessibilityRole="header" style={styles.headline}>Dinh dưỡng hôm nay</AppText>
      <AppText style={styles.caption}>Ước tính theo lịch đến {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</AppText>
      <View style={styles.valueRow}>
        <AppText style={styles.number}>{progress.consumedCalories.toLocaleString('vi-VN')}</AppText>
        <AppText style={styles.unit}>kcal</AppText>
      </View>
      <View style={styles.track}><View style={[styles.fill, { width: `${progress.progressPct}%` }]} /></View>
      <View style={styles.legend}><AppText style={styles.caption}>Mục tiêu {formatCalories(profile.daily_calorie_target)}</AppText>
        <AppText style={styles.caption}>Theo thực đơn {formatCalories(planned.calories)}</AppText></View>
    </View>
    <View style={styles.nutrients}>{nutrients.map(({ name, amount, total, color }) =>
      <View key={name} style={styles.nutrient}>
        <AppText style={styles.nutrientName}>{name}</AppText>
        <AppText style={styles.grams}>{amount.toLocaleString('vi-VN')} g</AppText>
        <AppText style={styles.plannedGrams}>/ {Math.round(total).toLocaleString('vi-VN')} g cả ngày</AppText>
        <View style={styles.miniTrack}><View style={[styles.fill, { backgroundColor: color, width: `${total > 0 ? Math.min(100, 100 * amount / total) : 0}%` }]} /></View>
      </View>)}</View>
    <Row><Action primary title="Chỉnh thực đơn" onPress={() => router.navigate('/schedule')} />
      <Action title="Xem thống kê" onPress={() => router.push('/analytics')} /></Row>
    <View style={styles.ringCard}>
      <Label kind="heading">Tiến độ theo lịch</Label>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <ProgressRing label="Hôm nay" progress={milestones.today} color={sage.leaf} />
        <ProgressRing label="Chu kỳ tuần" progress={milestones.week} color={sage.leaf} />
        <ProgressRing label="Toàn kỳ" progress={milestones.goal} color={sage.leaf} />
      </View>
      <Label kind="muted">Tiến độ cập nhật theo các mốc trong ngày.</Label>
    </View>
    <Label kind="heading">Các bữa hôm nay</Label>
    {!Object.keys(trackedMeals).length ? <StatusCard icon="calendar" title="Hôm nay chưa có bữa theo lịch">
      <Action primary title="Chọn món cho hôm nay" onPress={() => router.navigate({ pathname: '/schedule', params: { day: String(day) } })} />
    </StatusCard> : MEAL_TIME_WINDOWS.filter(({ slot }) => trackedMeals[slot]?.length).map(({ slot }) => {
      const meal = trackedMeals[slot] ?? [];
      return <Card key={slot}>
        <Label kind="heading">{MEAL_SLOT_LABELS[slot]}</Label>
        {meal.map(({ food, servings }) => <FoodLink key={food.id} food={food}
          detail={servings.toLocaleString('vi-VN') + ' khẩu phần · ' + formatCalories(food.calories * servings)} />)}
      </Card>;
    })}
    <Action title="Khám phá kho món Việt" onPress={() => router.navigate('/foods')} />
  </Page>;
}

const styles = StyleSheet.create({
  energy: { gap: 8, paddingTop: 12, paddingBottom: 4 },
  headline: { color: sage.ink, fontWeight: '700', fontSize: 26, letterSpacing: -0.9 },
  caption: { color: sage.muted, fontSize: 13 },
  valueRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', gap: 8 },
  number: { color: sage.ink, fontSize: 62, fontWeight: '600', letterSpacing: -3, fontVariant: ['tabular-nums'] },
  unit: { color: sage.ink, fontSize: 24, fontWeight: '600' },
  track: { height: 12, borderRadius: 8, backgroundColor: '#FFFFFF', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 8, backgroundColor: '#438029' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  nutrients: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  nutrient: { flexGrow: 1, flexBasis: 84, backgroundColor: '#FFFFFF', borderRadius: 18, padding: 12, gap: 4 },
  nutrientName: { color: sage.ink, fontSize: 13, fontWeight: '600' },
  grams: { color: sage.ink, fontSize: 19, fontWeight: '700' },
  plannedGrams: { color: sage.muted, fontSize: 12 },
  miniTrack: { height: 5, borderRadius: 8, backgroundColor: '#EDF1ED', marginTop: 5, overflow: 'hidden' },
  ringCard: { backgroundColor: '#FFFFFF', borderRadius: 22, gap: 12, padding: 16 },
});
