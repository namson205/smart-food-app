import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { Action, Card, Label, Page, Row, StatusCard, lightColors as colors } from '../../components/ui';
import { AppText } from '../../components/AppText';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodLink } from '../../components/FoodPhoto';
import { useSession } from '../../store/auth';
import { MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../../types/models';
import { dayMeals, nutritionForDay } from '../../utils/mealPlan';
import { calculateDailyProgress, formatCalories, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

export default function Dashboard() {
  const { book } = useSession();
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const timer = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(timer); }, []);
  const profile = book.profile;
  if (!profile) return null;
  const day = getDayOfWeekFromDate(now);
  const meals = dayMeals(book.week, day, book.foods);
  const progress = calculateDailyProgress(meals, profile.daily_calorie_target, profile.tdee, 1, now);
  return <Page title={'Chào ' + profile.full_name}
    subtitle={now.toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' })}>
    <Card>
      <View style={styles.energy}>
        <View style={styles.copy}>
          <Label kind="muted">Ước tính theo lịch đến {now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</Label>
          <AppText style={styles.number}>{formatCalories(progress.consumedCalories)}</AppText>
          <Label kind="muted">Mục tiêu {formatCalories(profile.daily_calorie_target)}</Label>
        </View>
        <View style={styles.ring} accessible accessibilityLabel={progress.progressPct + '% mục tiêu ngày'}>
          <Svg width={82} height={82} viewBox="0 0 82 82" aria-hidden>
            <Circle cx={41} cy={41} r={35} fill="none" stroke={colors.tint} strokeWidth={7} />
            {progress.progressPct > 0 && <Circle cx={41} cy={41} r={35} fill="none" stroke={colors.accent} strokeWidth={7}
              strokeLinecap="round" strokeDasharray={2 * Math.PI * 35} strokeDashoffset={(1 - progress.progressPct / 100) * 2 * Math.PI * 35}
              transform="rotate(-90 41 41)" />}
          </Svg>
          <View style={styles.percent}><AppText style={styles.percentText}>{progress.progressPct}%</AppText></View>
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
    </StatusCard> : MEAL_TIME_WINDOWS.map(({ slot, startHour, endHour }) => {
      const meal = meals[slot] ?? [];
      return <Card key={slot}>
        <View style={styles.mealHeading}><Label kind="heading">{MEAL_SLOT_LABELS[slot]}</Label>
          <Label kind="muted">{startHour}:00 – {endHour}:00</Label></View>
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
  ring: { alignItems: 'center', justifyContent: 'center' },
  percent: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  percentText: { fontWeight: '700', fontSize: 16, color: colors.ink },
  rule: { borderTopColor: colors.line, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 6 },
  mealHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  catalog: { borderRadius: 18, overflow: 'hidden', borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, backgroundColor: colors.card },
  catalogPhoto: { width: '100%', height: 140 },
  catalogLink: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: 16 },
});
