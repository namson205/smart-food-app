import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppText, typography } from '../../components/AppText';
import { AuthIcon } from '../../components/auth/AuthIcon';
import { FoodPhoto } from '../../components/FoodPhoto';
import { Action, Card, Field, Label, Page, Row, StatusCard, cardShadow, lightColors as colors } from '../../components/ui';
import { changeNotebook, useSession } from '../../store/auth';
import { MEAL_SLOT_LABELS, MEAL_TIME_WINDOWS, type MealSlot } from '../../types/models';
import { numberInput, searchText } from '../../utils/mealPlan';

const clearFilters = { category: '', slot: '' as MealSlot | '', min: '', max: '', protein: false };
export default function Foods() {
  const { book } = useSession();
  const [savedOnly, setSavedOnly] = useState(false);
  const [query, setQuery] = useState('');
  const [filters, setFilters] = useState(clearFilters);
  const [draft, setDraft] = useState(clearFilters);
  const [showFilters, setShowFilters] = useState(false);
  const [error, setError] = useState('');
  const categories = [...new Set(book.foods.map(f => f.category))].filter(category => category !== 'Món ăn sáng');
  const favoriteIds = new Set(book.favorites);
  const visibleFoods = savedOnly ? book.foods.filter(food => favoriteIds.has(food.id)) : book.foods;
  const missingFavorites = savedOnly ? book.favorites.filter(id => !book.foods.some(food => food.id === id)) : [];
  const matching = visibleFoods.filter(f => searchText(f.name).includes(searchText(query)) &&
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
    <View style={styles.searchRow}>
      <View style={styles.search}><AuthIcon name="search" color={colors.muted} size={19} />
        <TextInput accessibilityLabel="Tìm món" placeholder="Tìm món, ví dụ phở bò" value={query} onChangeText={setQuery}
          returnKeyType="search" placeholderTextColor={colors.muted} style={[typography.text, styles.input]} />
      </View>
      <Action compact title={showFilters ? 'Đóng bộ lọc' : 'Bộ lọc'} selected={showFilters}
        icon={<AuthIcon name="filter" color={colors.ink} />}
        onPress={() => { setDraft(filters); setShowFilters(!showFilters); setError(''); }} />
    </View>
    <Row>
      <Action compact title="Tất cả món" selected={!savedOnly} onPress={() => setSavedOnly(false)} />
      <Action compact title={`Đã lưu (${book.favorites.length})`} selected={savedOnly} onPress={() => setSavedOnly(true)} />
    </Row>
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
    {!!matching.length && <View style={styles.grid}>{matching.map(food => <Pressable key={food.id} accessibilityRole="button"
      accessibilityLabel={`Xem ${food.name}, ${food.calories} kcal mỗi khẩu phần`}
      style={({ pressed }) => [styles.tile, pressed && styles.pressed]}
      onPress={() => router.push({ pathname: '/food/[id]', params: { id: food.id } })}>
      <FoodPhoto food={food} tile />
      <View style={styles.foodInfo}>
        <AppText style={styles.category}>{food.category}</AppText>
        <AppText style={styles.foodName}>{food.name}</AppText>
        <AppText style={styles.portion}>{food.calories} kcal / khẩu phần</AppText>
      </View>
    </Pressable>)}</View>}
    {missingFavorites.map(id => <Card key={id}>
      <Label kind="muted">Món này hiện không có trong kho.</Label>
      <Action compact title="Bỏ lưu" onPress={() =>
        changeNotebook(current => ({ ...current, favorites: current.favorites.filter(item => item !== id) }))} />
    </Card>)}
    {!matching.length && !missingFavorites.length && <StatusCard icon={visibleFoods.length ? 'search' : 'bowl'}
      title={visibleFoods.length ? 'Không tìm thấy món phù hợp' : savedOnly ? 'Bạn chưa lưu món nào' : 'Kho món chưa có dữ liệu'}>
      {!!visibleFoods.length && <Action title="Xóa tìm kiếm và bộ lọc" onPress={() => { setFilters(clearFilters); setQuery(''); setShowFilters(false); }} />}
      {savedOnly && !visibleFoods.length && book.foods.length > 0 && <Action title="Xem tất cả món" onPress={() => {
        setSavedOnly(false); setFilters(clearFilters); setQuery(''); setShowFilters(false);
      }} />}
    </StatusCard>}
  </Page>;
}

const styles = StyleSheet.create({
  searchRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  search: { flex: 1, minWidth: 0, minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, backgroundColor: '#F5F7F9', borderRadius: 14 },
  input: { flex: 1, minWidth: 0, minHeight: 46, fontSize: 15, color: colors.ink },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  tile: { width: '48.5%', padding: 6, backgroundColor: colors.card, borderRadius: 17, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.line, boxShadow: cardShadow },
  pressed: { opacity: 0.75 },
  foodInfo: { flex: 1, gap: 4, padding: 6 },
  category: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  foodName: { color: colors.ink, fontWeight: '700', fontSize: 17, lineHeight: 22 },
  portion: { color: colors.muted, fontSize: 13, lineHeight: 18, marginTop: 'auto', paddingTop: 4 },
});
