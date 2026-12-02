import type { Food, MealItem, MealRole, MealSlot, MealTemplate, SavedScheduleSnapshot } from '../types/models';
import { MEAL_TIME_WINDOWS } from '../types/models';

export const days = [2, 3, 4, 5, 6, 7, 8] as const;
export type Meal = MealItem;

function roleOf(food: Food): MealRole {
  if (food.meal_role) return food.meal_role;
  if (food.category === 'Nước uống') return 'drink';
  if (food.category === 'Tráng miệng') return 'dessert';
  if (food.category === 'Món phụ' || food.category === 'Món ăn kèm') return 'vegetable';
  return 'complete';
}

function fitsSlot(food: Food, slot: MealSlot) {
  return food.meal_slots?.includes(slot) ?? false;
}

export function mealCalorieTarget(dailyTarget: number, slot: MealSlot) {
  const ratio = MEAL_TIME_WINDOWS.find(window => window.slot === slot)?.caloriePct ?? 0;
  return Number.isFinite(dailyTarget) && dailyTarget > 0 ? Math.floor(dailyTarget * ratio + 1e-9) : 0;
}

type Candidate = { meal: Meal[]; calories: number; rice: boolean };

function chooseMeal(foods: Food[], templates: MealTemplate[], slot: MealSlot, cap: number, rotation: number): Meal[] {
  const available = foods.filter(food => fitsSlot(food, slot) && Number.isFinite(food.calories) && food.calories > 0);
  const byId = new Map(available.map(food => [food.id, food]));
  const candidates = new Map<string, Candidate>();

  function add(key: string, parts: [Food, number][], rice = false) {
    const calories = parts.reduce((sum, [food, servings]) => sum + food.calories * servings, 0);
    if (calories > cap) return;
    if ((candidates.get(key)?.calories ?? -1) >= calories) return;
    candidates.set(key, {
      meal: parts.map(([food, servings]) => ({ food_id: food.id, servings })),
      calories,
      rice,
    });
  }

  if (slot === 'AFTERNOON') {
    for (const food of available) {
      for (const servings of [0.5, 0.75, 1]) add(food.id, [[food, servings]]);
    }
  } else {
    for (const template of templates) {
      if (!template.meal_slots.includes(slot)) continue;
      const items = [...template.meal_template_items].sort((a, b) => a.position - b.position);
      const required = items.filter(item => !item.is_optional).map(item => byId.get(item.food_id));
      if (template.kind === 'standalone') {
        const [food] = required;
        if (!food || required.length !== 1) continue;
        for (const servings of [0.75, 1, 1.25]) add(template.id, [[food, servings]]);
        continue;
      }
      const [rice, savory, side] = required;
      if (!rice || !savory || !side || required.length !== 3 || slot === 'MORNING') continue;
      const extras = items.filter(item => item.is_optional).flatMap(item => {
        const food = byId.get(item.food_id);
        return food ? [food] : [];
      });
      for (const ricePortion of [0.75, 1, 1.25, 1.5]) {
        for (const savoryPortion of [0.75, 1]) {
          for (const sidePortion of [0.5, 0.75, 1]) {
            const parts: [Food, number][] = [[rice, ricePortion], [savory, savoryPortion], [side, sidePortion]];
            add(template.id, parts, true);
            for (const extra of extras) add(template.id, [...parts, [extra, 0.5]], true);
          }
        }
      }
    }
  }

  const all = [...candidates.values()].sort((a, b) => b.calories - a.calories);
  const preferRice = rotation % 4 !== 0;
  const preferred = all.filter(candidate => candidate.rice === preferRice);
  const pool = preferred.length ? preferred : all;
  const best = pool[0];
  if (!best) return [];
  const near = pool.filter(candidate => best.calories - candidate.calories <= Math.max(25, cap * 0.12));
  return near[Math.abs(rotation) % near.length].meal;
}

export function scheduleDateKey(date: Date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-');
}

export function weekForDate(week: SavedScheduleSnapshot, day: number, date: Date): SavedScheduleSnapshot {
  const overrides = week[scheduleDateKey(date)];
  return overrides ? { ...week, [day]: { ...week[day], ...overrides } } : week;
}

export function makeWeek(foods: Food[], templates: MealTemplate[], target: number, start = 0): SavedScheduleSnapshot {
  const week: SavedScheduleSnapshot = {};
  for (const day of days) {
    week[day] = {};
    MEAL_TIME_WINDOWS.forEach(({ slot }, index) => {
      const meal = chooseMeal(foods, templates, slot, mealCalorieTarget(target, slot), start + day + index);
      if (meal.length) week[day][slot] = meal;
    });
  }
  return week;
}

export function changeMeal(
  week: SavedScheduleSnapshot, day: number, slot: MealSlot, meal: Meal | null, removeId?: string,
) {
  const meals = { ...week[day] };
  let items = meals[slot] ?? [];
  if (meal) {
    const index = items.findIndex(item => item.food_id === meal.food_id);
    items = index < 0 ? [...items, meal] : items.map((item, i) => i === index ? meal : item);
  } else {
    items = removeId ? items.filter(item => item.food_id !== removeId) : [];
  }
  if (items.length) meals[slot] = items;
  else delete meals[slot];
  return { ...week, [day]: meals };
}

export function suggestFoodsForMeal(foods: Food[], templates: MealTemplate[], slot: MealSlot, items: Meal[], current?: Meal) {
  const original = foods.find(food => food.id === current?.food_id);
  const occupied = new Set(items.map(item => item.food_id));
  const existing = new Set(items.filter(item => item.food_id !== original?.id).map(item => item.food_id));
  const hasRice = foods.some(food => existing.has(food.id) && roleOf(food) === 'staple');
  const companions = new Set<string>();
  for (const template of templates) {
    if (!template.meal_slots.includes(slot)) continue;
    const required = template.meal_template_items.filter(item => !item.is_optional);
    const matches = required.filter(item => existing.has(item.food_id)).length;
    if (!matches || (template.kind === 'rice' && matches < 2)) continue;
    for (const item of template.meal_template_items) companions.add(item.food_id);
  }

  function rank(food: Food) {
    if (companions.has(food.id)) return 0;
    const role = roleOf(food);
    if ((original && role === roleOf(original)) || (hasRice && ['protein', 'vegetable', 'soup'].includes(role))) return 1;
    if (role === 'complete' || role === 'snack') return 2;
    return 3;
  }

  return foods.filter(food => !occupied.has(food.id) && fitsSlot(food, slot))
    .sort((a, b) => rank(a) - rank(b) ||
      (original ? Math.abs(a.calories - original.calories) - Math.abs(b.calories - original.calories) : 0) ||
      a.name.localeCompare(b.name, 'vi'));
}

export function replaceMeal(week: SavedScheduleSnapshot, day: number, slot: MealSlot, oldId: string, meal: Meal, foods: Food[], templates: MealTemplate[]) {
  const items = week[day]?.[slot] ?? [];
  const current = items.find(item => item.food_id === oldId);
  if (!current || !suggestFoodsForMeal(foods, templates, slot, items, current).some(food => food.id === meal.food_id)) {
    throw new Error('Món thay thế không còn phù hợp. Hãy mở lại danh sách gợi ý.');
  }
  return { ...week, [day]: { ...week[day], [slot]: items.map(item => item.food_id === oldId ? meal : item) } };
}

export function mealCalories(items: Meal[], foods: Food[]) {
  return items.reduce((sum, item) => sum + (foods.find(food => food.id === item.food_id)?.calories ?? 0) * item.servings, 0);
}

export function mealCaloriePreview(
  items: Meal[], foods: Food[], slot: MealSlot, dailyTarget: number, meal: Meal, previousId = meal.food_id,
) {
  const target = mealCalorieTarget(dailyTarget, slot);
  const before = mealCalories(items, foods);
  const after = mealCalories([...items.filter(item => item.food_id !== previousId), meal], foods);
  const excess = dailyTarget > 0 ? Math.max(0, Math.ceil(after - target - 1e-9)) : 0;
  return { target, after, excess, blocked: excess > 0 && after > before + 0.000001 };
}

export function normalizeWeek(week: SavedScheduleSnapshot): SavedScheduleSnapshot {
  return Object.fromEntries(Object.entries(week).map(([day, meals]) => [
    day, Object.fromEntries(Object.entries(meals).map(([slot, items]) => [slot, Array.isArray(items) ? items : [items]])),
  ]));
}

export function dayMeals(week: SavedScheduleSnapshot, day: number, foods: Food[]) {
  const result: Partial<Record<MealSlot, { food: Food; servings: number }[]>> = {};
  for (const { slot } of MEAL_TIME_WINDOWS) {
    const resolved = (week[day]?.[slot] ?? []).flatMap(meal => {
      const food = foods.find(item => item.id === meal.food_id);
      return food ? [{ food, servings: meal.servings }] : [];
    });
    if (resolved.length) result[slot] = resolved;
  }
  return result;
}

export function nutritionForDay(week: SavedScheduleSnapshot, day: number, foods: Food[]) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const { food, servings } of Object.values(dayMeals(week, day, foods)).flat()) {
    totals.calories += food.calories * servings;
    totals.protein += food.protein * servings;
    totals.carbs += food.carbs * servings;
    totals.fat += food.fat * servings;
  }
  return totals;
}

export function searchText(text: string) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
}

export function numberInput(text: string) {
  return text.trim() ? Number(text.trim().replace(',', '.')) : NaN;
}
