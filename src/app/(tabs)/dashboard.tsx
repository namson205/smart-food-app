import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, Image, View } from 'react-native';
import { ProgressRing } from '../../components/ProgressRing';
import { Action, Card, Label, Page, Row } from '../../components/ui';
import { useSession } from '../../store/auth';
import { MEAL_SLOT_COLORS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../../types/models';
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
      <Label kind="muted">Ước tính theo thực đơn · {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</Label>
      <Label kind="title">{formatCalories(progress.consumedCalories)}</Label>
      <Label>Mục tiêu {formatCalories(profile.daily_calorie_target)} / ngày</Label>
      <Label kind="muted">Cả ngày theo lịch: {formatCalories(nutritionForDay(book.week, day, book.foods).calories)}</Label>
    </Card>
    <Row><Action primary title="Chỉnh thực đơn" onPress={() => router.navigate('/schedule')} />
      <Action title="Xem thống kê" onPress={() => router.push('/analytics')} /></Row>
    <Label kind="heading">Các bữa hôm nay</Label>
    {!Object.keys(meals).length && <Label kind="muted">Hôm nay chưa có món. Mở thực đơn để thêm bữa.</Label>}
    {MEAL_TIME_WINDOWS.map(({ slot }) => {
      const meal = meals[slot] ?? [];
      return <Card key={slot} accent={MEAL_SLOT_COLORS[slot]}>
        <Label kind="heading">{MEAL_SLOT_LABELS[slot]}</Label>
        {!meal.length && <Label kind="muted">Chưa có món</Label>}
        {meal.map(({ food, servings }) => <Row key={food.id}>
          <Label>{food.name} · {servings} khẩu phần · {formatCalories(food.calories * servings)}</Label>
          <Action compact title="Xem món" onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} />
        </Row>)}
      </Card>;
    })}
    <Card><Image accessible={false} source={require('../../../assets/bun-thit-nuong.jpg')} style={{ width: '100%', height: 125, borderRadius: 9 }} />
      <Action title="Khám phá kho món Việt" onPress={() => router.navigate('/foods')} /></Card>
  </Page>;
}
