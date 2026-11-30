import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Action, Card, Field, Label, Page, Row } from '../../components/ui';
import { DayPicker, MealEditor } from '../../components/MealEditor';
import { changeNotebook, useSession } from '../../store/auth';
import { DAY_OF_WEEK_LABELS, MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type MealSlot, type SavedScheduleSnapshot } from '../../types/models';
import { changeMeal, days, makeWeek, nutritionForDay, type Meal } from '../../utils/mealPlan';
import { formatCalories, getDayOfWeekFromDate } from '../../utils/nutritionCalculator';

export default function ScheduleRoute() {
  const { restore, generate } = useLocalSearchParams<{ restore?: string; generate?: string }>();
  return <Schedule key={restore || generate || 'week'} restore={restore} generate={!!generate} />;
}

function Schedule({ restore, generate }: { restore?: string; generate: boolean }) {
  const { book } = useSession();
  const saved = book.plans.find(p => p.id === restore);
  const [draft, setDraft] = useState<SavedScheduleSnapshot | null>(() =>
    saved?.week ?? (generate && book.profile && book.foods.length ? makeWeek(book.foods, book.profile.daily_calorie_target) : null));
  const [day, setDay] = useState<number>(getDayOfWeekFromDate);
  const [editing, setEditing] = useState<MealSlot | null>(null);
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState('');
  const [notice, setNotice] = useState('');
  const week = draft ?? book.week;
  const missing = days.filter(d => Object.values(week[d] ?? {}).some(meal => !book.foods.some(f => f.id === meal.food_id)));
  const hasMeals = Object.values(week).some(meals => Object.keys(meals).length > 0);

  async function edit(d: number, slot: MealSlot, meal: Meal | null) {
    if (draft) setDraft(changeMeal(draft, d, slot, meal));
    else await changeNotebook(b => ({ ...b, week: changeMeal(b.week, d, slot, meal) }));
    setEditing(null);
    setNotice(draft ? 'Đã sửa bản xem trước.' : 'Đã cập nhật bữa ăn.');
  }
  function closePreview() {
    setDraft(null); setEditing(null);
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
    <DayPicker day={day} onChange={d => { setDay(d); setEditing(null); setNotice(''); }} />
    <Label kind="heading">{DAY_OF_WEEK_LABELS[day]} · {formatCalories(nutritionForDay(week, day, book.foods).calories)}</Label>
    {MEAL_TIME_WINDOWS.map(({ slot }) => {
      const meal = week[day]?.[slot];
      const food = book.foods.find(f => f.id === meal?.food_id);
      if (editing === slot) return <MealEditor key={day + slot} foods={book.foods} week={week} initialDay={day} initialSlot={slot}
        onCancel={() => setEditing(null)} onSave={edit} />;
      return <Card key={slot}><Label kind="muted">{MEAL_SLOT_LABELS[slot]}</Label>
        <Label kind="heading">{food?.name ?? (meal ? 'Món đã rời kho' : 'Chưa chọn món')}</Label>
        {meal && food && <Label>{meal.servings} khẩu phần · {formatCalories(food.calories * meal.servings)}</Label>}
        <Row><Action compact title={meal ? 'Sửa bữa' : 'Thêm món'} onPress={() => { setEditing(slot); setNotice(''); }} />
          {food && <Action compact title="Chi tiết" onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })} />}
          {meal && <Action compact title="Xóa bữa" onPress={() => edit(day, slot, null)} />}</Row>
      </Card>;
    })}
    {!!notice && <Label kind="muted">{notice}</Label>}
    {!draft && <Card><Label kind="heading">Thực đơn cả tuần</Label>
      <Action title="Tạo lịch mới để xem trước" disabled={!book.foods.length} onPress={() => {
        setDraft(makeWeek(book.foods, book.profile!.daily_calorie_target, Math.floor(Math.random() * 1000))); setEditing(null); setSaving(false); setNotice('');
      }} />
      {saving ? <><Field label="Tên thực đơn" value={name} onChangeText={setName} placeholder="Ví dụ: Tuần đi học" />
        <Row><Action primary title="Lưu bản sao" onPress={bookmark} /><Action title="Hủy" onPress={() => setSaving(false)} /></Row></> :
        <Action title="Lưu thực đơn vào hồ sơ" disabled={!hasMeals} onPress={() => setSaving(true)} />}
    </Card>}
  </Page>;
}
