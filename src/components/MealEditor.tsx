import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Action, Card, Field, Label, Row, lightColors as colors, sage } from './ui';
import { AppText } from './AppText';
import { WeekPicker } from './ScheduleOverview';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type Food, type MealSlot, type MealTemplate, type SavedScheduleSnapshot } from '../types/models';
import { mealCaloriePreview, numberInput, searchText, suggestFoodsForMeal, type Meal } from '../utils/mealPlan';
import { formatCalories } from '../utils/nutritionCalculator';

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
  return <Card>
    <Label kind="heading">{replace ? 'Đổi món' : initialMeal ? 'Sửa khẩu phần' : fixedFood ? 'Thêm vào thực đơn' : DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]}</Label>
    {fixedFood && !initialMeal ? <>
      <WeekPicker day={day} onDayChange={setDay} /><Row>{MEAL_TIME_WINDOWS.map(w =>
        <Action compact key={w.slot} title={MEAL_SLOT_LABELS[w.slot]} selected={slot === w.slot} onPress={() => setSlot(w.slot)} />)}</Row>
    </> : !fixedFood && <>
      <Label kind="muted">Gợi ý cho {MEAL_SLOT_LABELS[slot].toLowerCase()}</Label>
      <Field label="Tìm món" value={query} onChangeText={setQuery} placeholder="Ví dụ: phở bò" />
      {options.map(f => <Pressable key={f.id} accessibilityRole="button" accessibilityState={{ selected: f.id === id }}
        onPress={() => { setId(currentId => currentId === f.id ? '' : f.id); setError(''); }}
        style={({ pressed }) => [styles.option, (pressed || f.id === id) && styles.activeOption]}>
        <View style={styles.optionText}><AppText style={styles.foodName}>{f.name}</AppText>
          <Label kind="muted">{formatCalories(f.calories * (initialMeal?.servings ?? 1))}</Label></View>
        <View style={styles.radio}>{f.id === id && <View style={styles.dot} />}</View>
      </Pressable>)}
      {!options.length && <Label kind="muted">Không tìm thấy món phù hợp cho buổi này.</Label>}
    </>}
    {current && <Label kind="muted">Món hiện tại: {food?.name ?? 'Món đã rời kho'} · {current.servings} khẩu phần</Label>}
    <Field label="Số khẩu phần" value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" />
    {preview && <View style={styles.preview}>
      <Label kind="heading">{MEAL_SLOT_LABELS[slot]} sau chỉnh sửa</Label>
      <Label kind="muted">{formatCalories(preview.after)}{preview.target > 0 ? ` / ${formatCalories(preview.target)} mục tiêu` : ''}</Label>
      {preview.excess > 0 && <Label kind="error">
        Vượt mục tiêu bữa {formatCalories(preview.excess)}.{preview.blocked ? ' Hãy giảm khẩu phần hoặc chọn món khác.' : ''}
      </Label>}
    </View>}
    {!!error && <Label kind="error">{error}</Label>}
    <Row><Action primary disabled={preview?.blocked} title={replace ? 'Áp dụng món thay thế' : current ? 'Lưu khẩu phần' : 'Thêm món'} onPress={save} />
      <Action title="Hủy" onPress={onCancel} /></Row>
  </Card>;
}

const styles = StyleSheet.create({
  option: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, backgroundColor: colors.card },
  activeOption: { backgroundColor: sage.background, borderColor: sage.leaf },
  optionText: { flex: 1, minWidth: 0, gap: 2 },
  foodName: { fontSize: 15, fontWeight: '600', color: colors.ink },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 1, borderColor: colors.muted, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: sage.leaf },
  preview: { gap: 6, padding: 14, borderRadius: 12, backgroundColor: colors.tint },
});
