import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodPhoto } from '../../components/FoodPhoto';
import { Action, Card, Field, Label, Page, Row, useColors } from '../../components/ui';
import { DayPicker, MealEditor } from '../../components/MealEditor';
import { changeNotebook, useSession } from '../../store/auth';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_COLORS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type MealSlot, type SavedScheduleSnapshot } from '../../types/models';
import { changeMeal, days, makeWeek, mealCalorieTarget, mealCalories, nutritionForDay, replaceMeal, type Meal } from '../../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

export default function ScheduleRoute() {
  const { restore, generate, day } = useLocalSearchParams<{ restore?: string; generate?: string; day?: string }>();
  const initialDay = days.find(value => String(value) === day);
  return <Schedule key={restore || generate || 'week'} restore={restore} generate={!!generate} initialDay={initialDay} />;
}

function Schedule({ restore, generate, initialDay }: { restore?: string; generate: boolean; initialDay?: number }) {
  const { book } = useSession();
  const colors = useColors();
  const saved = book.plans.find(p => p.id === restore);
  const [draft, setDraft] = useState<SavedScheduleSnapshot | null>(() =>
    saved?.week ?? (generate && book.profile && book.foods.length ? makeWeek(book.foods, book.templates, book.profile.daily_calorie_target) : null));
  const [localDay, setDay] = useState<number>(getDayOfWeekFromDate);
  const day = initialDay ?? localDay;
  const [editing, setEditing] = useState<{ slot: MealSlot; editor?: { meal?: Meal; replace?: boolean } } | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [initialCalories, setInitialCalories] = useState<Partial<Record<number, number>>>({});
  const week = draft ?? book.week;
  const missing = days.filter(d => Object.values(week[d] ?? {}).flat().some(meal => !book.foods.some(f => f.id === meal.food_id)));
  const hasMeals = Object.values(week).some(meals => Object.keys(meals).length > 0);

  const dailyCalories = Math.round(nutritionForDay(week, day, book.foods).calories);
  const target = book.profile?.daily_calorie_target ?? 0;
  const overTarget = target > 0 ? dailyCalories - target : 0;
  const increase = dailyCalories - (initialCalories[day] ?? dailyCalories);

  async function updateWeek(d: number, slot: MealSlot, update: (value: SavedScheduleSnapshot) => SavedScheduleSnapshot) {
    const before = Math.round(nutritionForDay(week, d, book.foods).calories);
    if (draft) setDraft(update(draft));
    else await changeNotebook(b => ({ ...b, week: update(b.week) }));
    setInitialCalories(current => current[d] === undefined ? { ...current, [d]: before } : current);
    setEditing(current => current?.slot === slot ? { slot } : current);
    setNotice(draft ? 'Đã sửa bản xem trước.' : 'Đã cập nhật bữa ăn.');
  }

  function edit(d: number, slot: MealSlot, meal: Meal | null, removeId?: string) {
    return updateWeek(d, slot, current => changeMeal(current, d, slot, meal, removeId));
  }

  function closePreview() {
    setDraft(null); setEditing(null); setInitialCalories({});
    if (restore || generate) router.setParams({ restore: '', generate: '' });
  }
  async function apply() {
    if (!draft || missing.length) return;
    await changeNotebook(b => ({ ...b, week: draft }));
    closePreview(); setNotice('Đã áp dụng thực đơn.');
  }
  async function bookmark() {
    if (!name.trim()) throw new Error('Nhập tên cho bản lưu.');
    await changeNotebook(b => ({ ...b, plans: [...b.plans, { id: String(Date.now()), title: name.trim(), week: b.week }] }));
    setSaving(false); setName(''); setNotice('Đã lưu thực đơn vào Hồ sơ.');
  }
  return <Page title={draft ? 'Xem trước thực đơn' : 'Thực đơn tuần'}
    subtitle={draft ? 'Chọn từng ngày để chỉnh. Nhấn Áp dụng khi bạn đã hài lòng.' : 'Một tuần, bốn bữa mỗi ngày.'}>
    {draft && <Card tinted><Label kind="heading">{saved?.title ?? 'Lịch mới theo mục tiêu kcal'}</Label>
      {!!missing.length && <Label kind="error">Món đã rời kho tại {missing.map(d => DAY_OF_WEEK_LABELS[d]).join(', ')}. Chọn món khác hoặc xóa ô trước khi áp dụng.</Label>}
      <Row><Action primary title="Áp dụng cả tuần" disabled={!!missing.length} onPress={apply} /><Action title="Hủy xem trước" onPress={closePreview} /></Row>
    </Card>}
    <DayPicker day={day} onChange={d => { if (initialDay !== undefined) router.setParams({ day: String(d) }); setDay(d); setEditing(null); setNotice(''); }} />
    <Card tinted accent={overTarget > 0 ? colors.error : undefined}>
      <Label kind="heading">{DAY_OF_WEEK_LABELS[day]} · {formatCalories(dailyCalories)}</Label>
      {target > 0 && <Label kind="muted">Mục tiêu cả ngày · {formatCalories(target)}</Label>}
      {overTarget > 0 && <Label kind="error">Thực đơn vượt mục tiêu {formatCalories(overTarget)}.</Label>}
      {increase > 0 && <Label kind={overTarget > 0 ? 'error' : 'muted'}>
        Tăng {formatCalories(increase)} so với trước khi chỉnh.
      </Label>}
    </Card>
    {MEAL_TIME_WINDOWS.map(({ slot, startHour, endHour }) => {
      const meals = week[day]?.[slot] ?? [];
      const items = meals.map(meal => ({ meal, food: book.foods.find(f => f.id === meal.food_id) }));
      const total = mealCalories(meals, book.foods);
      const mealTarget = mealCalorieTarget(target, slot);
      const isEditing = editing?.slot === slot;
      const editor = isEditing ? editing.editor : undefined;
      const selectedFood = editor?.meal && book.foods.find(f => f.id === editor.meal?.food_id);
      const replacement = editor?.replace ? editor.meal : undefined;
      return <Card key={slot} accent={MEAL_SLOT_COLORS[slot]}>
        <View style={styles.mealHeader}>
          <View style={styles.mealText}>
            <Label kind="heading">{MEAL_SLOT_LABELS[slot]}</Label>
            <Label kind="muted">{startHour}:00–{endHour}:00</Label>
          </View>
          <View style={[styles.mealTotal, { backgroundColor: colors.tint }]}>
            <Text style={[styles.kcal, { color: colors.accent }]}>{formatCalories(total)}</Text>
            {mealTarget > 0 && <Text style={[styles.mealGoal, { color: colors.muted }]}>/ {formatCalories(mealTarget)}</Text>}
          </View>
          {!isEditing && <Action compact title={`Chỉnh sửa ${MEAL_SLOT_LABELS[slot]}`}
            icon={<AuthIcon name="edit" color={colors.accent} />}
            onPress={() => { setEditing({ slot }); setNotice(''); }} />}
        </View>
        {!items.length && <View style={[styles.emptyMeal, { borderTopColor: colors.line }]}>
          <Label kind="muted">{draft && !saved ? 'Khung trống. Thêm món phù hợp với mục tiêu kcal của bữa.' : 'Chưa chọn món'}</Label>
        </View>}
        {items.map(({ meal, food }) => <View style={[styles.mealRow, { borderTopColor: colors.line }]} key={meal.food_id}>
          <View style={styles.dish}>
            <FoodPhoto food={food} compact />
            <View style={styles.mealText}>
              <Text style={[styles.dishName, { color: colors.ink }]}>{food?.name ?? 'Món đã rời kho'}</Text>
              <Label kind="muted">{meal.servings.toLocaleString('vi-VN')} khẩu phần</Label>
              {isEditing && food && <Text style={[styles.kcal, { color: colors.accent }]}>{formatCalories(food.calories * meal.servings)}</Text>}
            </View>
          </View>
          {!isEditing && food && <Text style={[styles.kcal, { color: colors.accent }]}>{formatCalories(food.calories * meal.servings)}</Text>}
          {isEditing && <View style={styles.mealActions}>
            {food && <>
              <Action compact title={`Sửa khẩu phần ${food.name}`}
                icon={<AuthIcon name="edit" color={colors.accent} />}
                onPress={() => setEditing({ slot, editor: { meal } })} />
              <Action compact title={`Đổi món ${food.name}`}
                icon={<AuthIcon name="swap" color={colors.accent} />}
                onPress={() => setEditing({ slot, editor: { meal, replace: true } })} />
              <Action compact title={`Xem chi tiết ${food.name}`}
                icon={<AuthIcon name="eye" color={colors.accent} />}
                onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} />
            </>}
            <Action compact title={`Bỏ ${food?.name ?? 'món đã rời kho'}`}
              icon={<AuthIcon name="trash" color={colors.error} />}
              onPress={() => edit(day, slot, null, meal.food_id)} />
          </View>}
        </View>)}
        {editor && <MealEditor key={(editor.meal?.food_id ?? 'new') + (replacement ? '-replace' : '')}
          foods={book.foods} templates={book.templates} week={week} initialDay={day} initialSlot={slot} dailyTarget={target}
          fixedFood={replacement ? undefined : selectedFood} initialMeal={editor.meal} replace={!!replacement}
          onCancel={() => setEditing({ slot })}
          onSave={replacement
            ? (d, period, meal) => updateWeek(d, period, current =>
                replaceMeal(current, d, period, replacement.food_id, meal, book.foods, book.templates))
            : edit} />}
        {isEditing && <View style={styles.footer}>
          {!editor && <Action compact title="Thêm món" onPress={() => setEditing({ slot, editor: {} })} />}
          <View style={styles.cancel}><Action compact title="Hủy" onPress={() => setEditing(null)} /></View>
        </View>}
      </Card>;
    })}
    {!!notice && <Label kind="muted">{notice}</Label>}
    {!draft && <Card><Label kind="heading">Thực đơn cả tuần</Label>
      <Action title="Tạo lịch mới để xem trước" disabled={!book.foods.length} onPress={() => {
        setDraft(makeWeek(book.foods, book.templates, book.profile!.daily_calorie_target, Math.floor(Math.random() * 1000))); setEditing(null); setInitialCalories({}); setSaving(false); setNotice('');
      }} />
      {saving ? <><Field label="Tên thực đơn" value={name} onChangeText={setName} placeholder="Ví dụ: Tuần đi học" />
        <Row><Action primary title="Lưu bản sao" onPress={bookmark} /><Action title="Hủy" onPress={() => setSaving(false)} /></Row></> :
        <Action title="Lưu thực đơn vào hồ sơ" disabled={!hasMeals} onPress={() => setSaving(true)} />}
    </Card>}
  </Page>;
}

const styles = StyleSheet.create({
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingBottom: 3 },
  mealTotal: { flexShrink: 0, paddingVertical: 6, paddingHorizontal: 9, borderRadius: 8 },
  mealRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
  dish: { flexGrow: 1, flexShrink: 1, flexBasis: 132, flexDirection: 'row', alignItems: 'center', gap: 10 },
  mealText: { flex: 1, minWidth: 0 },
  dishName: { fontSize: 15, fontWeight: '600', lineHeight: 20 },
  kcal: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  mealGoal: { fontSize: 11, textAlign: 'right' },
  mealActions: { flexShrink: 0, flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
  emptyMeal: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 10 },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cancel: { marginLeft: 'auto' },
});
