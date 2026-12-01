import { useState } from 'react';
import { Action, Card, Label, Meter, Page, Row } from '../components/ui';
import { useSession } from '../store/auth';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS } from '../types/models';
import { dayMeals, days, nutritionForDay } from '../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../utils/nutritionCalculator';

const periods = ['Ngày', 'Tuần', 'Tháng', 'Năm'] as const;
export default function Analytics() {
  const { book } = useSession();
  const [period, setPeriod] = useState<typeof periods[number]>('Tuần');
  const now = new Date();
  const today = getDayOfWeekFromDate(now);
  const daily = days.map(day => nutritionForDay(book.week, day, book.foods));
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const rows: { label: string; calories: number }[] = [];
  function addDay(day: number) {
    const n = daily[day - 2];
    totals.calories += n.calories; totals.protein += n.protein; totals.carbs += n.carbs; totals.fat += n.fat;
    return n.calories;
  }
  if (period === 'Ngày') {
    addDay(today);
    const meals = dayMeals(book.week, today, book.foods);
    for (const { slot } of MEAL_TIME_WINDOWS) {
      const meal = meals[slot] ?? [];
      rows.push({ label: MEAL_SLOT_LABELS[slot], calories: meal.reduce((sum, item) => sum + item.food.calories * item.servings, 0) });
    }
  } else if (period === 'Tuần') {
    for (const day of days) rows.push({ label: DAY_OF_WEEK_LABELS[day], calories: addDay(day) });
  } else {
    const year = now.getFullYear();
    const first = period === 'Năm' ? 0 : now.getMonth();
    const last = period === 'Năm' ? 11 : first;
    for (let month = first; month <= last; month++) {
      let subtotal = 0;
      const length = new Date(year, month + 1, 0).getDate();
      for (let date = 1; date <= length; date++) {
        subtotal += addDay(getDayOfWeekFromDate(new Date(year, month, date)));
        if (period === 'Tháng' && (date % 7 === 0 || date === length)) {
          rows.push({ label: 'Ngày ' + (Math.floor((date - 1) / 7) * 7 + 1) + '–' + date, calories: subtotal });
          subtotal = 0;
        }
      }
      if (period === 'Năm') rows.push({ label: 'Tháng ' + (month + 1), calories: subtotal });
    }
  }
  const max = Math.max(1, ...rows.map(r => r.calories));
  const projection = period === 'Tháng' || period === 'Năm';
  return <Page back title="Thống kê dinh dưỡng" subtitle={projection ? 'Dự phóng từ thực đơn tuần lặp lại' : 'Ước tính theo thực đơn'}>
    <Row>{periods.map(p => <Action compact key={p} selected={p === period} title={p} onPress={() => setPeriod(p)} />)}</Row>
    <Card tinted><Label kind="muted">{period === 'Ngày' ? 'Hôm nay' : period === 'Tuần' ? 'Tổng tuần đang áp dụng' :
      period === 'Tháng' ? 'Dự phóng tháng ' + (now.getMonth() + 1) + '/' + now.getFullYear() : 'Dự phóng năm ' + now.getFullYear()}</Label>
      <Label kind="title">{formatCalories(totals.calories)}</Label>
      <Label>Đạm {Math.round(totals.protein)} g · Tinh bột {Math.round(totals.carbs)} g · Béo {Math.round(totals.fat)} g</Label></Card>
    {totals.calories > 0 ? <Card><Label kind="heading">Phân bố năng lượng</Label>{rows.map(r =>
      <Card key={r.label}><Label>{r.label} · {formatCalories(r.calories)}</Label><Meter value={100 * r.calories / max} /></Card>)}</Card> :
      <Card><Label>Chưa có bữa ăn trong khoảng này. Mở tab Thực đơn để thêm món.</Label></Card>}
  </Page>;
}
