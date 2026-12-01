import { useState } from 'react';
import { Action, Card, Field, Label, Row } from './ui';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type Food, type MealSlot, type MealTemplate, type SavedScheduleSnapshot } from '../types/models';
import { days, mealCaloriePreview, numberInput, searchText, suggestFoodsForMeal, type Meal } from '../utils/mealPlan';
import { formatCalories } from '../utils/nutritionCalculator';

export function DayPicker({ day, onChange }: { day: number; onChange: (day: number) => void }) {
  return <Row>{days.map(d => <Action compact key={d} selected={day === d} title={d === 8 ? 'CN' : 'T' + d} onPress={() => onChange(d)} />)}</Row>;
}

type Props = { foods: Food[]; templates: MealTemplate[]; week: SavedScheduleSnapshot; initialDay: number; initialSlot: MealSlot; dailyTarget: number;
  replace?: boolean; fixedFood?: Food; initialMeal?: Meal; onSave: (day: number, slot: MealSlot, meal: Meal) => Promise<void> | void; onCancel: () => void };

export function MealEditor({ foods, templates, week, initialDay, initialSlot, dailyTarget, replace, fixedFood, initialMeal, onSave, onCancel }: Props) {
  const [day, setDay] = useState(initialDay);
  const [slot, setSlot] = useState(initialSlot);
  const [id, setId] = useState(fixedFood?.id ?? '');
  const [quantity, setQuantity] = useState(String(initialMeal?.servings ?? 1));
  const [query, setQuery] = useState('');
  const [error, setError] = useState('');
  const food = foods.find(f => f.id === id);
  const servings = numberInput(quantity);
  const items = week[day]?.[slot] ?? [];
  const current = items.find(item => item.food_id === id);
  const options = fixedFood ? [] : suggestFoodsForMeal(foods, templates, slot, items, initialMeal)
    .filter(option => searchText(option.name).includes(searchText(query)));
  const preview = food && Number.isFinite(servings) && servings > 0
    ? mealCaloriePreview(items, foods, slot, dailyTarget, { food_id: food.id, servings }, replace ? initialMeal?.food_id : undefined)
    : null;
  async function save() {
    if (!food || !Number.isFinite(servings) || servings <= 0) { setError('Chọn món và nhập số khẩu phần lớn hơn 0.'); return; }
    if (preview?.blocked) return;
    await onSave(day, slot, { food_id: food.id, servings });
  }
  return <Card tinted>
    <Label kind="heading">{replace ? 'Đổi món' : initialMeal ? 'Sửa khẩu phần' : fixedFood ? 'Thêm vào thực đơn' : DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]}</Label>
    {fixedFood && !initialMeal ? <>
      <DayPicker day={day} onChange={setDay} /><Row>{MEAL_TIME_WINDOWS.map(w =>
        <Action compact key={w.slot} title={MEAL_SLOT_LABELS[w.slot]} selected={slot === w.slot} onPress={() => setSlot(w.slot)} />)}</Row>
      <Label>{DAY_OF_WEEK_LABELS[day]} · {MEAL_SLOT_LABELS[slot]}</Label>
    </> : !fixedFood && <>
      <Label kind="muted">Gợi ý cho {MEAL_SLOT_LABELS[slot].toLowerCase()}</Label>
      <Field label="Tìm món" value={query} onChangeText={setQuery} placeholder="Ví dụ: phở bò" />
      <Row>{options.map(f => <Action key={f.id} compact
        title={`${f.name} · ${formatCalories(f.calories * (initialMeal?.servings ?? 1))}`}
        selected={f.id === id} onPress={() => { setId(currentId => currentId === f.id ? '' : f.id); setError(''); }} />)}</Row>
      {!options.length && <Label kind="muted">Không tìm thấy món phù hợp cho buổi này.</Label>}
    </>}
    {current && <Label kind="muted">Món hiện tại: {food?.name ?? 'Món đã rời kho'} · {current.servings} khẩu phần</Label>}
    <Field label="Số khẩu phần" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
    {preview && <Card accent={preview.excess ? '#b84b3e' : undefined}>
      <Label kind="heading">{MEAL_SLOT_LABELS[slot]} sau chỉnh sửa</Label>
      <Label kind="muted">{formatCalories(preview.after)}{preview.target > 0 ? ` / ${formatCalories(preview.target)} mục tiêu` : ''}</Label>
      {preview.excess > 0 && <Label kind="error">
        Vượt mục tiêu bữa {formatCalories(preview.excess)}.{preview.blocked ? ' Hãy giảm khẩu phần hoặc chọn món khác.' : ''}
      </Label>}
    </Card>}
    {!!error && <Label kind="error">{error}</Label>}
    <Row><Action primary disabled={preview?.blocked} title={replace ? 'Áp dụng món thay thế' : current ? 'Lưu khẩu phần' : 'Thêm món'} onPress={save} />
      <Action title="Hủy" onPress={onCancel} /></Row>
  </Card>;
}
