import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText as Text } from '../../components/AppText';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodPhoto } from '../../components/FoodPhoto';
import { Action, Card, Field, Label, Page, Row, lightColors as colors, sage } from '../../components/ui';
import { MealEditor } from '../../components/MealEditor';
import { WeekComboBox } from '../../components/WeekComboBox';
import { ScheduleOverview } from '../../components/ScheduleOverview';
import { changeNotebook, useSession } from '../../store/auth';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type MealSlot, type SavedScheduleSnapshot } from '../../types/models';
import { addCalendarDays, getEligibleMealSlots, getScheduleRange } from '../../utils/goalProgress';
import { changeMeal, days, makeWeek, mealCalorieTarget, mealCalories, replaceMeal, scheduleDateKey, weekForDate, type Meal } from '../../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

export default function ScheduleRoute() {
  const { restore, generate, day } = useLocalSearchParams<{ restore?: string; generate?: string; day?: string }>();
  const initialDay = days.find(value => String(value) === day);
  return <Schedule key={restore || generate || 'week'} restore={restore} generate={!!generate} initialDay={initialDay} />;
}

function Schedule({ restore, generate, initialDay }: { restore?: string; generate: boolean; initialDay?: number }) {
  const { book } = useSession();
  const saved = book.plans.find(p => p.id === restore);
  const [draft, setDraft] = useState<SavedScheduleSnapshot | null>(() =>
    saved?.week ?? (generate && book.profile && book.foods.length ? makeWeek(book.foods, book.templates, book.profile.daily_calorie_target) : null));
  const [selection, setSelection] = useState<{ date: number; requestedDay?: number }>();
  const [weekNumber, setWeekNumber] = useState<number>();
  const now = new Date();
  const weeks = book.profile?.target_weeks;
  const appliedAt = draft ? now.toISOString() : book.scheduleAppliedAt;
  const { start, end } = getScheduleRange(appliedAt, weeks);
  const anchor = start ?? now;
  const firstMonday = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - getDayOfWeekFromDate(anchor) + 2);
  // Use UTC dates to count calendar days across daylight-saving changes.
  const calendarDay = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
  const pageOf = (date: Date) => Math.floor((calendarDay(date) - calendarDay(firstMonday)) / 7) + 1;
  const lastMealDate = end && end.getHours() === MEAL_TIME_WINDOWS[0].startHour ? addCalendarDays(end, -1) : end;
  const totalWeeks = lastMealDate ? pageOf(lastMealDate) : 1;
  const activeWeek = Math.max(1, Math.min(totalWeeks, weekNumber ?? pageOf(now)));
  const dates = Array.from({ length: 7 }, (_, index) => addCalendarDays(firstMonday, (activeWeek - 1) * 7 + index));
  const slotsFor = (date: Date) => appliedAt ? getEligibleMealSlots(date, appliedAt, weeks) : null;
  const enabledDates = dates.filter(date => slotsFor(date)?.size !== 0);
  const selectedDate = enabledDates.find(date => selection?.date === date.getTime() && selection.requestedDay === initialDay)
    ?? enabledDates.find(date => getDayOfWeekFromDate(date) === initialDay)
    ?? enabledDates.find(date => calendarDay(date) === calendarDay(now))
    ?? enabledDates[0] ?? dates[0];
  const day = getDayOfWeekFromDate(selectedDate);
  const visibleSlots = slotsFor(selectedDate);
  const visibleWindows = MEAL_TIME_WINDOWS.filter(({ slot }) => !visibleSlots || visibleSlots.has(slot));
  const [editing, setEditing] = useState<{ slot: MealSlot; editor?: { meal?: Meal; replace?: boolean } } | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const [initialCalories, setInitialCalories] = useState<Partial<Record<number, number>>>({});
  const dateKey = scheduleDateKey(selectedDate);
  const week = draft ?? weekForDate(book.week, day, selectedDate);
  const missing = days.filter(d => Object.values(week[d] ?? {}).flat().some(meal => !book.foods.some(f => f.id === meal.food_id)));
  const hasMeals = Object.values(week).some(meals => Object.keys(meals).length > 0);

  const caloriesFor = (d: number) => Math.round(mealCalories(
    (d === day ? visibleWindows : MEAL_TIME_WINDOWS).flatMap(({ slot }) => week[d]?.[slot] ?? []),
    book.foods,
  ));
  const dailyCalories = caloriesFor(day);
  const target = book.profile?.daily_calorie_target ?? 0;
  const overTarget = target > 0 ? dailyCalories - target : 0;
  const increase = dailyCalories - (initialCalories[day] ?? dailyCalories);

  async function updateWeek(d: number, slot: MealSlot, update: (value: SavedScheduleSnapshot) => SavedScheduleSnapshot) {
    const before = caloriesFor(d);
    if (draft) setDraft(update(draft));
    else await changeNotebook(b => {
      const overrides = b.week[dateKey];
      if (d !== day || !overrides?.[slot]) return { ...b, week: update(b.week) };
      const updated = update(weekForDate(b.week, day, selectedDate));
      return { ...b, week: { ...b.week, [dateKey]: { ...overrides, [slot]: updated[d]?.[slot] ?? [] } } };
    });
    setInitialCalories(current => current[d] === undefined ? { ...current, [d]: before } : current);
    setEditing(current => current?.slot === slot ? { slot } : current);
    setNotice(draft ? 'Đã sửa bản xem trước.' : 'Đã cập nhật bữa ăn.');
  }

  function edit(d: number, slot: MealSlot, meal: Meal | null, removeId?: string) {
    return updateWeek(d, slot, current => changeMeal(current, d, slot, meal, removeId));
  }

  function goToWeek(value: number) {
    setWeekNumber(value);
    setSelection(undefined);
    setEditing(null);
    setNotice('');
  }

  function closePreview() {
    setDraft(null); setEditing(null); setInitialCalories({}); setWeekNumber(undefined); setSelection(undefined);
    if (restore || generate) router.setParams({ restore: '', generate: '' });
  }
  async function apply() {
    if (!draft || missing.length) return;
    await changeNotebook(b => ({ ...b, week: draft, scheduleAppliedAt: undefined }));
    closePreview(); setNotice('Đã áp dụng thực đơn. Tiến độ bắt đầu từ bữa kế tiếp.');
  }
  async function bookmark() {
    if (!name.trim()) throw new Error('Nhập tên cho bản lưu.');
    await changeNotebook(b => ({ ...b, plans: [...b.plans, { id: String(Date.now()), title: name.trim(), week: Object.fromEntries(days.flatMap(d => b.week[d] ? [[d, b.week[d]]] : [])) }] }));
    setSaving(false); setName(''); setNotice('Đã lưu thực đơn vào Hồ sơ.');
  }
  return <Page title={draft ? 'Xem trước thực đơn' : 'Thực đơn tuần'}
    subtitle={draft ? 'Chọn từng ngày để chỉnh trước khi áp dụng.' : 'Thực đơn sắp tới theo ngày.'}>
    {draft && <Card tinted><Label kind="heading">{saved?.title ?? 'Lịch mới theo mục tiêu kcal'}</Label>
      {!!missing.length && <Label kind="error">Món đã rời kho tại {missing.map(d => DAY_OF_WEEK_LABELS[d]).join(', ')}. Chọn món khác hoặc xóa ô trước khi áp dụng.</Label>}
      <Row><Action primary title="Áp dụng cả tuần" disabled={!!missing.length} onPress={apply} /><Action title="Hủy xem trước" onPress={closePreview} /></Row>
    </Card>}
    <Label kind="heading">Tuần {activeWeek}/{totalWeeks} · {dates[0].toLocaleDateString('vi-VN')} – {dates[6].toLocaleDateString('vi-VN')}</Label>
    {totalWeeks > 1 && <Row>
      <Action compact title="Tuần trước" disabled={activeWeek === 1} onPress={() => goToWeek(activeWeek - 1)} />
      <Action compact title="Tuần sau" disabled={activeWeek === totalWeeks} onPress={() => goToWeek(activeWeek + 1)} />
    </Row>}
    {totalWeeks > 1 && <WeekComboBox activeWeek={activeWeek} totalWeeks={totalWeeks}
      firstMonday={firstMonday} onChange={goToWeek} />}
    <ScheduleOverview dates={dates} enabledDates={enabledDates} selectedDate={selectedDate} calories={dailyCalories} target={target} onDateChange={date => {
      setSelection({ date: date.getTime(), requestedDay: initialDay }); setEditing(null); setNotice('');
    }} />
    {visibleWindows.length < MEAL_TIME_WINDOWS.length && <Label kind="muted">Ngày này chỉ hiển thị các bữa trong khoảng lập lịch.</Label>}
    {overTarget > 0 && <Label kind="error">Thực đơn vượt mục tiêu {formatCalories(overTarget)}.</Label>}
    {increase > 0 && <Label kind={overTarget > 0 ? 'error' : 'muted'}>
      Tăng {formatCalories(increase)} so với trước khi chỉnh.
    </Label>}
    {visibleWindows.map(({ slot }) => {
      const meals = week[day]?.[slot] ?? [];
      const items = meals.map(meal => ({ meal, food: book.foods.find(f => f.id === meal.food_id) }));
      const total = mealCalories(meals, book.foods);
      const mealTarget = mealCalorieTarget(target, slot);
      const isEditing = editing?.slot === slot;
      const editor = isEditing ? editing.editor : undefined;
      const selectedFood = editor?.meal && book.foods.find(f => f.id === editor.meal?.food_id);
      const replacement = editor?.replace ? editor.meal : undefined;
      return <View key={slot} style={styles.mealSection}>
        <View style={styles.mealHeader}>
          <View style={styles.mealText}>
            <Text accessibilityRole="header" style={styles.mealTitle}>{MEAL_SLOT_LABELS[slot]}</Text>
          </View>
          {!isEditing && <Action compact title={`Chỉnh sửa ${MEAL_SLOT_LABELS[slot]}`}
            icon={<AuthIcon name="edit" color={sage.leaf} />}
            onPress={() => { setEditing({ slot }); setNotice(''); }} />}
        </View>
        <Card>
          {!draft && book.week[dateKey]?.[slot] && <Label kind="muted">Điều chỉnh riêng cho ngày này</Label>}
          {!items.length && <Label kind="muted">{draft && !saved ? 'Khung trống. Thêm món phù hợp với mục tiêu kcal của bữa.' : 'Chưa chọn món'}</Label>}
          {items.map(({ meal, food }, index) => <View style={[styles.mealRow, index > 0 && styles.divider]} key={meal.food_id}>
            <View style={styles.dish}>
              <FoodPhoto food={food} />
              <View style={styles.mealText}>
                <Text style={styles.dishName}>{food?.name ?? 'Món đã rời kho'}</Text>
                <View style={styles.dishMeta}>
                  <Text style={styles.servings}>{meal.servings.toLocaleString('vi-VN')} khẩu phần</Text>
                  {food && <Text style={styles.kcal}>{formatCalories(food.calories * meal.servings)}</Text>}
                </View>
              </View>
            </View>
            {isEditing && <View style={styles.mealActions}>
              {food && <>
                <Action compact title={`Sửa khẩu phần ${food.name}`}
                  icon={<AuthIcon name="edit" color={sage.leaf} />}
                  onPress={() => setEditing({ slot, editor: { meal } })} />
                <Action compact title={`Đổi món ${food.name}`}
                  icon={<AuthIcon name="swap" color={sage.leaf} />}
                  onPress={() => setEditing({ slot, editor: { meal, replace: true } })} />
                <Action compact title={`Xem chi tiết ${food.name}`}
                  icon={<AuthIcon name="eye" color={sage.leaf} />}
                  onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} />
              </>}
              <Action compact title={`Bỏ ${food?.name ?? 'món đã rời kho'}`}
                icon={<AuthIcon name="trash" color={colors.error} />}
                onPress={() => edit(day, slot, null, meal.food_id)} />
            </View>}
          </View>)}
          {(mealTarget > 0 || items.length > 1) && <View style={[styles.totals, styles.divider]}>
            <Text style={styles.servings}>{items.length > 1 ? 'Tổng năng lượng bữa' : 'Mục tiêu bữa'}</Text>
            <Text style={styles.totalValue}>{formatCalories(items.length > 1 ? total : mealTarget)}
              {items.length > 1 && mealTarget > 0 && <Text style={styles.servings}> / {formatCalories(mealTarget)}</Text>}
            </Text>
          </View>}
          {editor && <MealEditor key={(editor.meal?.food_id ?? 'new') + (replacement ? '-replace' : '')}
            foods={book.foods} templates={book.templates} week={week} initialDay={day} initialSlot={slot} dailyTarget={target}
            fixedFood={replacement ? undefined : selectedFood} initialMeal={editor.meal} replace={!!replacement}
            onCancel={() => setEditing({ slot })}
            onSave={replacement
              ? (d, period, meal) => updateWeek(d, period, current =>
                  replaceMeal(current, d, period, replacement.food_id, meal, book.foods, book.templates))
              : edit} />}
          {isEditing && <View style={styles.footer}>
            {!editor && <Action primary compact title="Thêm món" onPress={() => setEditing({ slot, editor: {} })} />}
            <View style={styles.cancel}><Action compact title="Hủy" onPress={() => setEditing(null)} /></View>
          </View>}
        </Card>
      </View>;
    })}
    {!!notice && <Label kind="muted">{notice}</Label>}
    {!draft && <Card><Label kind="heading">Thực đơn cả tuần</Label>
      <Action primary={!saving} title="Tạo lịch mới để xem trước" disabled={!book.foods.length} onPress={() => {
        setDraft(makeWeek(book.foods, book.templates, book.profile!.daily_calorie_target, Math.floor(Math.random() * 1000))); setEditing(null); setInitialCalories({}); setWeekNumber(undefined); setSelection(undefined); setSaving(false); setNotice('');
      }} />
      {saving ? <><Field label="Tên thực đơn" value={name} onChangeText={setName} placeholder="Ví dụ: Tuần đi học" />
        <Row><Action primary title="Lưu bản sao" onPress={bookmark} /><Action title="Hủy" onPress={() => setSaving(false)} /></Row></> :
        <Action title="Lưu thực đơn vào hồ sơ" disabled={!hasMeals} onPress={() => setSaving(true)} />}
    </Card>}
  </Page>;
}

const styles = StyleSheet.create({
  mealSection: { gap: 9, marginTop: 6 },
  mealHeader: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mealTitle: { fontSize: 23, lineHeight: 29, fontWeight: '700', color: colors.ink },
  mealRow: { gap: 8 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line, paddingTop: 10 },
  dish: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  mealText: { flex: 1, minWidth: 0, gap: 3 },
  dishName: { fontSize: 17, fontWeight: '700', lineHeight: 23, color: colors.ink },
  dishMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 10, rowGap: 3 },
  servings: { color: colors.muted, fontSize: 13, fontWeight: '400' },
  kcal: { color: colors.ink, fontSize: 13, fontWeight: '600' },
  totals: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 5 },
  totalValue: { color: colors.ink, fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  mealActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'flex-end' },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cancel: { marginLeft: 'auto' },
});
