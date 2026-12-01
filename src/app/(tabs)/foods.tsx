import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { FoodPhoto } from '../../components/FoodPhoto';
import { Action, Card, Field, Label, Page, Row } from '../../components/ui';
import { useSession } from '../../store/auth';
import { MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type MealSlot } from '../../types/models';
import { numberInput, searchText } from '../../utils/mealPlan';

const clearFilters = { category: '', slot: '' as MealSlot | '', min: '', max: '', protein: false };
export default function Foods() {
  const { book } = useSession();
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(clearFilters);
  const [draft, setDraft] = useState(clearFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState('');
  const categories = [...new Set(book.foods.map(f => f.category))].filter(category => category !== 'Món ăn sáng');
  const matching = book.foods.filter(f => searchText(f.name).includes(searchText(query)) &&
    (!filters.category || f.category === filters.category) && (!filters.slot || f.meal_slots?.includes(filters.slot)) &&
    (!filters.protein || f.protein >= 20) &&
    (!filters.min || f.calories >= numberInput(filters.min)) && (!filters.max || f.calories <= numberInput(filters.max)));
  function apply() {
    const min = draft.min.trim() ? numberInput(draft.min) : 0;
    const max = draft.max.trim() ? numberInput(draft.max) : Infinity;
    if (!Number.isFinite(min) || min < 0 || (draft.max.trim() && !Number.isFinite(max)) || max < min) {
      setError('Nhập khoảng kcal hợp lệ: từ 0 trở lên, mức tối đa lớn hơn hoặc bằng mức tối thiểu.'); return;
    }
    setFilters({ ...draft, min: draft.min.trim(), max: draft.max.trim() }); setShowFilters(false); setError('');
  }
  return <Page title="Kho món Việt">
    <Field label="Tìm món" placeholder="Ví dụ: phở bò" value={query} onChangeText={setQuery} />
    <Action compact title={showFilters ? 'Đóng bộ lọc' : 'Bộ lọc'}
      onPress={() => { setDraft(filters); setShowFilters(!showFilters); setError(''); }} />
    {showFilters && <Card><Label kind="heading">Lọc món</Label><Label>Danh mục</Label><Row>{['', ...categories].map(item =>
      <Action compact key={item} title={item || 'Tất cả'} selected={item === draft.category} onPress={() => setDraft({ ...draft, category: item })} />)}</Row>
      <Label>Phù hợp buổi</Label>
      <Row>
        <Action compact title="Mọi buổi" selected={!draft.slot} onPress={() => setDraft({ ...draft, slot: '' })} />
        {MEAL_TIME_WINDOWS.map(({ slot }) => <Action compact key={slot} title={MEAL_SLOT_LABELS[slot]}
          selected={draft.slot === slot} onPress={() => setDraft({ ...draft, slot })} />)}
      </Row>
      <Field label="Từ (kcal/khẩu phần)" value={draft.min} keyboardType="decimal-pad" onChangeText={min => setDraft({ ...draft, min })} />
      <Field label="Đến (kcal/khẩu phần)" value={draft.max} keyboardType="decimal-pad" onChangeText={max => setDraft({ ...draft, max })} />
      <Action compact selected={draft.protein} title="Giàu đạm · từ 20 g/khẩu phần" onPress={() => setDraft({ ...draft, protein: !draft.protein })} />
      {!!error && <Label kind="error">{error}</Label>}<Row><Action primary title="Áp dụng" onPress={apply} /><Action title="Xóa bộ lọc" onPress={() => { setDraft(clearFilters); setFilters(clearFilters); setShowFilters(false); }} /></Row>
    </Card>}
    <Label kind="muted">{matching.length} món{filters.category ? ' · ' + filters.category : ''}{filters.slot ? ' · ' + MEAL_SLOT_LABELS[filters.slot] : ''}</Label>
    {matching.map(food => <Pressable key={food.id} accessibilityRole="button" accessibilityLabel={'Xem ' + food.name}
      onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })}>
      <Card><View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
        <FoodPhoto food={food} /><View style={{ flex: 1, gap: 3 }}><Label kind="heading">{food.name}</Label>
          <Label kind="muted">{food.category} · {food.calories} kcal/khẩu phần</Label></View></View></Card></Pressable>)}
    {!matching.length && <Card><Label>{book.foods.length ? 'Không tìm thấy món phù hợp.' : 'Kho món chưa có dữ liệu.'}</Label>
      {!!book.foods.length && <Action title="Xóa tìm kiếm và bộ lọc" onPress={() => { setFilters(clearFilters); setQuery(''); setShowFilters(false); }} />}</Card>}
  </Page>;
}
