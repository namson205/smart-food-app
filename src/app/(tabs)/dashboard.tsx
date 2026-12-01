import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Image, Pressable, StyleSheet, View } from 'react-native';
import { ProgressRing } from '../../components/ProgressRing';
import { Action, Card, Label, Page, Row, StatusCard, lightColors as colors } from '../../components/ui';
import { AppText } from '../../components/AppText';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodLink } from '../../components/FoodPhoto';
import { useSession } from '../../store/auth';
import { MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../../types/models';
import { getGoalProgress } from '../../utils/goalProgress';
import { dayMeals, nutritionForDay } from '../../utils/mealPlan';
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
  const meals = dayMeals(book.week, day, book.foods);
  const progress = calculateDailyProgress(meals, profile.daily_calorie_target, profile.tdee, 1, now);
  const milestones = getGoalProgress(now, profile.created_at, profile.target_weeks);
  return <Page title={'Chào ' + profile.full_name}
    subtitle={now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}>
    <Card tinted>
      <Label kind="heading">Tiến độ theo lịch</Label>
      <View style={{ flexDirection: 'row', gap: 4 }}>
        <ProgressRing label="Hôm nay" progress={milestones.today} />
        <ProgressRing label="Tuần này" progress={milestones.week} />
        <ProgressRing label="Toàn kỳ" progress={milestones.goal} />
      </View>
      <Label kind="muted">Tiến độ cập nhật theo các mốc trong ngày.</Label>
    </Card>
    <Card>
      <View style={styles.energy}>
        <View style={styles.copy}>
          <Label kind="muted">Ước tính theo lịch đến {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</Label>
          <AppText style={styles.number}>{formatCalories(progress.consumedCalories)}</AppText>
          <Label kind="muted">Mục tiêu {formatCalories(profile.daily_calorie_target)}</Label>
        </View>
      </View>
      <View style={styles.rule}><Label kind="muted">Cả ngày theo thực đơn</Label>
        <AppText style={styles.percentText}>{formatCalories(nutritionForDay(book.week, day, book.foods).calories)}</AppText></View>
    </Card>
    <Row><Action primary title="Chỉnh thực đơn" onPress={() => router.navigate('/schedule')} />
      <Action title="Xem thống kê" onPress={() => router.push('/analytics')} /></Row>
    <Label kind="heading">Các bữa hôm nay</Label>
    {!Object.keys(meals).length ? <StatusCard icon="calendar" title="Hôm nay chưa có món">
      <Action primary title="Chọn món cho hôm nay" onPress={() => router.navigate({ pathname: '/schedule', params: { day: String(day) } })} />
    </StatusCard> : MEAL_TIME_WINDOWS.map(({ slot }) => {
      const meal = meals[slot] ?? [];
      return <Card key={slot}>
        <Label kind="heading">{MEAL_SLOT_LABELS[slot]}</Label>
        {!meal.length && <Label kind="muted">Chưa có món</Label>}
        {meal.map(({ food, servings }) => <FoodLink key={food.id} food={food}
          detail={servings.toLocaleString('vi-VN') + ' khẩu phần · ' + formatCalories(food.calories * servings)} />)}
      </Card>;
    })}
    <Pressable accessibilityRole="button" accessibilityLabel="Khám phá kho món Việt" onPress={() => router.navigate('/foods')}
      style={({ pressed }) => [styles.catalog, pressed && { opacity: 0.8 }]}>
      <Image accessible={false} source={require('../../../assets/bun-thit-nuong.jpg')} style={styles.catalogPhoto} />
      <View style={styles.catalogLink}><Label kind="heading">Khám phá kho món Việt</Label><AuthIcon name="arrow" color={colors.ink} /></View>
    </Pressable>
  </Page>;
}

const styles = StyleSheet.create({
  energy: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  copy: { flex: 1, minWidth: 0, gap: 4 },
  number: { fontSize: 31, lineHeight: 38, fontWeight: '700', color: colors.ink, fontVariant: ['tabular-nums'] },
  percentText: { fontWeight: '700', fontSize: 16, color: colors.ink },
  rule: { borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  catalog: { borderRadius: 18, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, backgroundColor: colors.card },
  catalogPhoto: { width: '100%', height: 140 },
  catalogLink: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 16 },
});
