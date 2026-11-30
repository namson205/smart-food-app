import { useState } from 'react';
import { Action, Card, Field, Label, Row } from './ui';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type Food, type MealSlot, type SavedScheduleSnapshot } from '../types/models';
import { days, numberInput, searchText, type Meal } from '../utils/mealPlan';
import { formatCalories } from '../utils/nutritionCalculator';

export function DayPicker({ day, onChange }: { day: number; onChange: (day: number) => void }) {
  return <Row>{days.map(d => <Action compact key={d} selected={day === d} title={d === 8 ? 'CN' : 'T' + d} onPress={() => onChange(d)} />)}</Row>;
}

type Props = { foods: Food[]; week: SavedScheduleSnapshot; initialDay: number; initialSlot: MealSlot;
  fixedFood?: Food; onSave: (day: number, slot: MealSlot, meal: Meal) => Promise<void> | void; onCancel: () => void };

export function MealEditor({ foods, week, initialDay, initialSlot, fixedFood, onSave, onCancel }: Props) {
  const [day, setDay] = useState(initialDay);
  const [slot, setSlot] = useState(initialSlot);
  const current = week[day]?.[slot];
  const [id, setId] = useState(fixedFood?.id ?? current?.food_id ?? '');
  const [quantity, setQuantity] = useState(String(fixedFood ? 1 : current?.servings ?? 1));
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const food = foods.find(f => f.id === id);
  const servings = numberInput(quantity);
  const existing = foods.find(f => f.id === current?.food_id);
  async function save() {
    if (!food || !Number.isFinite(servings) || servings <= 0) { setError('Chọn món và nhập số khẩu phần lớn hơn 0.'); return; }
    await onSave(day, slot, { food_id: food.id, servings });
  }
  return <Card tinted>
    <Label kind="heading">{fixedFood ? 'Thêm vào thực đơn' : DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]}</Label>
    {fixedFood ? <>
      <DayPicker day={day} onChange={setDay} /><Row>{MEAL_TIME_WINDOWS.map(w =>
        <Action compact key={w.slot} title={MEAL_SLOT_LABELS[w.slot]} selected={slot === w.slot} onPress={() => setSlot(w.slot)} />)}</Row>
      <Label>{DAY_OF_WEEK_LABELS[day]} · {MEAL_SLOT_LABELS[slot]}</Label>
    </> : <>
      <Field label="Tìm món để chọn" value={query} onChangeText={setQuery} placeholder="Tên món" />
      <Row>{foods.filter(f => searchText(f.name).includes(searchText(query))).map(f =>
        <Action key={f.id} compact title={f.name} selected={f.id === id} onPress={() => setId(f.id)} />)}</Row>
    </>}
    {current && <Label kind="muted">Món hiện tại: {existing?.name ?? 'Món đã rời kho'} · {current.servings} khẩu phần</Label>}
    <Field label="Số khẩu phần" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
    {food && Number.isFinite(servings) && servings > 0 && <Label>{food.name} · {formatCalories(food.calories * servings)}</Label>}
    {!!error && <Label kind="error">{error}</Label>}
    <Row><Action primary title={current && current.food_id !== id ? 'Xác nhận thay món' : 'Lưu bữa ăn'} onPress={save} />
      <Action title="Hủy" onPress={onCancel} /></Row>
  </Card>;
}
