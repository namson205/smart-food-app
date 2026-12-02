import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AppText } from '../../components/AppText';
import { FoodPhoto } from '../../components/FoodPhoto';
import { MealEditor } from '../../components/MealEditor';
import { Action, Label, Page, Row, StatusCard, sage } from '../../components/ui';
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
  if (!food) return <Page mint back title="Chi tiết món">
    <StatusCard icon="bowl" title="Món đã rời kho" detail="Bạn có thể chọn một món khác trong kho.">
      <Action primary title="Mở kho món" onPress={() => router.navigate('/foods')} />
    </StatusCard>
  </Page>;
  const saved = book.favorites.includes(food.id);
  const nutrients = [
    { label: 'kcal', value: food.calories },
    { label: 'g đạm', value: food.protein },
    { label: 'g tinh bột', value: food.carbs },
    { label: 'g chất béo', value: food.fat },
  ];
  return <Page mint back title="Chi tiết món">
    <View style={styles.plate}><View style={styles.rim}><FoodPhoto food={food} large /></View></View>
    <View style={styles.sheet}>
      <View style={styles.dishHeading}>
        <AppText style={styles.category}>{food.category}</AppText>
        <AppText accessibilityRole="header" style={styles.name}>{food.name}</AppText>
        <Label kind="muted">{food.portion_label ? '1 khẩu phần · ' + food.portion_label : 'Mỗi khẩu phần'}</Label>
      </View>
      <View style={styles.nutrients}>{nutrients.map(({ label, value }) =>
        <View key={label} style={styles.nutrient}><AppText style={styles.value}>{value.toLocaleString('vi-VN')}</AppText>
          <AppText style={styles.unit}>{label}</AppText></View>)}</View>
      <View style={styles.tags}><AppText style={styles.sugar}>Đường · {food.sugar.toLocaleString('vi-VN')} g</AppText>
        {food.meal_slots?.map(slot => <AppText key={slot} style={styles.tag}>{MEAL_SLOT_LABELS[slot]}</AppText>)}</View>
      <Row><Action primary title="Thêm vào thực đơn" onPress={() => { setEditing(true); setNotice(''); }} />
        <Action title={saved ? 'Bỏ lưu món' : 'Lưu món'} onPress={() => changeNotebook(b => ({ ...b, favorites: b.favorites.includes(id) ? b.favorites.filter(i => i !== id) : [...b.favorites, id] }))} /></Row>
      {editing && <MealEditor fixedFood={food} foods={book.foods} templates={book.templates} week={book.week} initialDay={getDayOfWeekFromDate()} initialSlot="LUNCH" dailyTarget={book.profile?.daily_calorie_target ?? 0}
        onCancel={() => setEditing(false)} onSave={async (day, slot, meal) => {
          await changeNotebook(b => ({ ...b, week: changeMeal(b.week, day, slot, meal) }));
          setEditing(false); setNotice('Đã lưu vào ' + DAY_OF_WEEK_LABELS[day] + ' · ' + MEAL_SLOT_LABELS[slot]);
        }} />}
      {!!notice && <Label kind="muted">{notice}</Label>}
      <View style={styles.section}><Label kind="heading">Nguyên liệu</Label>{food.ingredients.map((item, n) =>
        <View key={n} style={styles.ingredient}><View style={styles.copy}><Label>{item.name}</Label></View>
          <AppText style={styles.amount}>{item.amount}</AppText></View>)}</View>
      <View style={styles.section}><Label kind="heading">Cách nấu</Label>{food.instructions.map((step, i) =>
        <View key={i} style={styles.step}><View style={styles.marker}><AppText style={styles.stepNumber}>{i + 1}</AppText></View>
          <View style={styles.copy}><Label>{step}</Label></View></View>)}</View>
    </View>
  </Page>;
}

const styles = StyleSheet.create({
  plate: { width: '76%', maxWidth: 244, aspectRatio: 1, alignSelf: 'center', padding: 9, borderColor: '#FFFFFF', borderWidth: 1, borderRadius: 150 },
  rim: { flex: 1, padding: 9, borderRadius: 140, borderWidth: 1, borderColor: '#FFFFFF' },
  sheet: { backgroundColor: '#FFFFFF', borderRadius: 26, padding: 20, gap: 16 },
  dishHeading: { alignItems: 'center', gap: 4 },
  category: { color: sage.leaf, fontSize: 13, fontWeight: '600' },
  name: { color: sage.ink, fontSize: 28, fontWeight: '700', letterSpacing: -0.8, textAlign: 'center' },
  nutrients: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'stretch', padding: 10, backgroundColor: '#E9F0DA', borderRadius: 18, rowGap: 8 },
  nutrient: { flexGrow: 1, flexBasis: 51, alignItems: 'center', gap: 4, paddingVertical: 3 },
  value: { color: sage.ink, fontSize: 18, fontWeight: '700' },
  unit: { color: sage.muted, fontSize: 12, textAlign: 'center' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { color: sage.leaf, backgroundColor: '#EAF2E9', borderRadius: 14, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 5, fontSize: 12 },
  sugar: { color: '#744B53', backgroundColor: '#F9EAED', borderRadius: 14, overflow: 'hidden', paddingHorizontal: 10, paddingVertical: 5, fontSize: 12 },
  section: { gap: 10 },
  ingredient: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingTop: 9, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#D6E3D9' },
  copy: { flex: 1, minWidth: 0 },
  amount: { maxWidth: '45%', color: sage.muted, fontSize: 14, lineHeight: 20, textAlign: 'right' },
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4 },
  marker: { minWidth: 28, minHeight: 28, backgroundColor: sage.lime, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  stepNumber: { fontSize: 14, fontWeight: '700', color: sage.ink },
});
