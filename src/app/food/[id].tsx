import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { FoodPhoto } from '../../components/FoodPhoto';
import { MealEditor } from '../../components/MealEditor';
import { Action, Card, Label, MetricGrid, Page, Row, StatusCard, lightColors as colors } from '../../components/ui';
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
  if (!food) return <Page back title="Chi tiết món">
    <StatusCard icon="bowl" title="Món đã rời kho" detail="Bạn có thể chọn một món khác trong kho.">
      <Action primary title="Mở kho món" onPress={() => router.navigate('/foods')} />
    </StatusCard>
  </Page>;
  const saved = book.favorites.includes(food.id);
  return <Page back title={food.name} subtitle={food.category}>
    <FoodPhoto food={food} large />
    <Card><View><Label kind="title">{food.calories} kcal</Label>
      <Label kind="muted">{food.portion_label ? '1 khẩu phần · ' + food.portion_label : 'Mỗi khẩu phần'}</Label></View>
      <MetricGrid items={[
        { label: 'Đạm', value: food.protein + ' g' }, { label: 'Tinh bột', value: food.carbs + ' g' },
        { label: 'Chất béo', value: food.fat + ' g' }, { label: 'Đường', value: food.sugar + ' g' },
      ]} /></Card>
    <Row><Action primary title="Thêm vào thực đơn" onPress={() => { setEditing(true); setNotice(''); }} />
      <Action title={saved ? 'Bỏ lưu món' : 'Lưu món'} onPress={() => changeNotebook(b => ({ ...b, favorites: b.favorites.includes(id) ? b.favorites.filter(i => i !== id) : [...b.favorites, id] }))} /></Row>
    {editing && <MealEditor fixedFood={food} foods={book.foods} templates={book.templates} week={book.week} initialDay={getDayOfWeekFromDate()} initialSlot="LUNCH" dailyTarget={book.profile?.daily_calorie_target ?? 0}
      onCancel={() => setEditing(false)} onSave={async (day, slot, meal) => {
        await changeNotebook(b => ({ ...b, week: changeMeal(b.week, day, slot, meal) }));
        setEditing(false); setNotice('Đã lưu vào ' + DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]);
      }} />}
    {!!notice && <Label kind="muted">{notice}</Label>}
    <Card><Label kind="heading">Nguyên liệu</Label>{food.ingredients.map((item, n) =>
      <View key={n} style={styles.ingredient}><View style={styles.copy}><Label>{item.name}</Label></View>
        <AppText style={styles.amount}>{item.amount}</AppText></View>)}</Card>
    <Card><Label kind="heading">Cách nấu</Label>{food.instructions.map((step, i) =>
      <View key={i} style={styles.step}><View style={styles.marker}><AppText style={styles.stepNumber}>{i + 1}</AppText></View>
        <View style={styles.copy}><Label>{step}</Label></View></View>)}</Card>
  </Page>;
}

const styles = StyleSheet.create({
  ingredient: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingTop: 9, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  copy: { flex: 1, minWidth: 0 },
  amount: { maxWidth: '45%', color: colors.muted, fontSize: 14, lineHeight: 20, textAlign: 'right' },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4 },
  marker: { minWidth: 28, minHeight: 28, backgroundColor: colors.tint, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontSize: 14, fontWeight: '700', color: colors.ink },
});
