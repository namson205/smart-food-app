import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FoodPhoto } from '../../components/FoodPhoto';
import { MealEditor } from '../../components/MealEditor';
import { Action, Card, Label, Page, Row } from '../../components/ui';
import { changeNotebook, useSession } from '../../store/auth';
import { changeMeal } from '../../utils/mealPlan';
import { getDayOfWeekFromDate } from '../../utils/nutritionCalculator';
import { MEAL_SLOT_LABELS, DAY_OF_WEEK_LABELS } from '../../types/models';

export default function FoodDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { book } = useSession();
  const food = book.foods.find(f => f.id === id);
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState('');
  if (!food) return <Page back title="Món đã rời kho" subtitle="Quay lại kho để chọn một món khác." />;
  const saved = book.favorites.includes(food.id);
  return <Page back title={food.name} subtitle={food.category}>
    <FoodPhoto food={food} large />
    <Card tinted><Label kind="heading">{food.calories} kcal / khẩu phần</Label>
      {food.portion_label && <Label kind="muted">1 khẩu phần · {food.portion_label}</Label>}
      <Label>Đạm {food.protein} g · Tinh bột {food.carbs} g · Béo {food.fat} g · Đường {food.sugar} g</Label></Card>
    <Row><Action primary title="Thêm vào thực đơn" onPress={() => { setEditing(true); setNotice(''); }} />
      <Action title={saved ? 'Bỏ lưu món' : 'Lưu món'} onPress={() => changeNotebook(b => ({ ...b, favorites: b.favorites.includes(id) ? b.favorites.filter(i => i !== id) : [...b.favorites, id] }))} /></Row>
    {editing && <MealEditor fixedFood={food} foods={book.foods} templates={book.templates} week={book.week} initialDay={getDayOfWeekFromDate()} initialSlot="LUNCH" dailyTarget={book.profile?.daily_calorie_target ?? 0}
      onCancel={() => setEditing(false)} onSave={async (day, slot, meal) => {
        await changeNotebook(b => ({ ...b, week: changeMeal(b.week, day, slot, meal) }));
        setEditing(false); setNotice('Đã lưu vào ' + DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]);
      }} />}
    {!!notice && <Label kind="muted">{notice}</Label>}
    <Card><Label kind="heading">Nguyên liệu</Label>{food.ingredients.map((i, n) => <Label key={n}>{i.name} · {i.amount}</Label>)}</Card>
    <Card><Label kind="heading">Cách nấu</Label>{food.instructions.map((step, i) => <Label key={i}>{i + 1}. {step}</Label>)}</Card>
  </Page>;
}
