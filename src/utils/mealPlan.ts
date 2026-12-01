import type { Food, MealItem, MealRole, MealSlot, SavedScheduleSnapshot } from '../types/models';
import { MEAL_TIME_WINDOWS } from '../types/models';

export const days = [2, 3, 4, 5, 6, 7, 8] as const;
export type Meal = MealItem;

function roleOf(food: Food): MealRole {
  if (food.meal_role) return food.meal_role;
  if (food.category === 'Nước uống') return 'drink';
  if (food.category === 'Tráng miệng') return 'dessert';
  if (food.category === 'Món phụ' || food.category === 'Món ăn kèm') return 'vegetable';
  if (food.name === 'Cá Kho Tộ') return 'protein';
  if (food.name === 'Yến Mạch Trái Cây' || food.name === 'Gỏi Cuốn Tôm Thịt') return 'snack';
  return 'complete';
}

function chooseMeal(foods: Food[], slot: MealSlot, kcal: number, rotation: number): Meal[] {
  const available = foods.filter(food => food.calories > 0);
  const byRole = (role: MealRole) => available.filter(food => roleOf(food) === role);
  const complete = byRole('complete');
  const breakfast = complete.filter(food => food.name !== 'Bún Chả Hà Nội');
  const extras = [...byRole('drink'), ...byRole('dessert')];
  const candidates: { meal: Meal[]; distance: number; riceMeal: boolean }[] = [];

  function add(parts: [Food, number][], riceMeal = false) {
    const calories = parts.reduce((sum, [food, servings]) => sum + food.calories * servings, 0);
    candidates.push({
      meal: parts.map(([food, servings]) => ({ food_id: food.id, servings })),
      distance: Math.abs(kcal - calories),
      riceMeal,
    });
  }

  if (slot === 'AFTERNOON') {
    for (const food of [...byRole('snack'), ...extras]) {
      for (const servings of [0.5, 0.75, 1]) add([[food, servings]]);
    }
  } else {
    for (const food of slot === 'MORNING' ? breakfast : complete) {
      for (const servings of [0.75, 1, 1.25]) {
        add([[food, servings]]);
        for (const extra of extras) add([[food, servings], [extra, 0.5]]);
      }
    }
    if (slot !== 'MORNING') {
      for (const rice of byRole('staple')) {
        for (const protein of byRole('protein')) {
          for (const vegetable of byRole('vegetable')) {
            for (const soup of byRole('soup')) {
              for (const servings of [0.75, 1, 1.25]) {
                add([[rice, servings], [protein, servings], [vegetable, 0.5], [soup, 0.5]], true);
              }
            }
          }
        }
      }
    }
  }

  candidates.sort((a, b) => a.distance - b.distance);
  const best = candidates[0];
  if (!best) return [];
  const riceMeals = candidates.filter(item => item.riceMeal && item.distance <= best.distance + 80);
  const near = rotation % 2 === 0 && riceMeals.length
    ? riceMeals
    : candidates.filter(item => item.distance <= best.distance + Math.max(25, kcal * 0.15));
  const byMain = new Map<string, typeof best>();
  for (const item of near) {
    const key = item.meal.map(part => part.food_id).join(',');
    if (!byMain.has(key)) byMain.set(key, item);
  }
  const choices = [...byMain.values()].slice(0, 12);
  return choices[rotation % choices.length].meal;
}

export function makeWeek(foods: Food[], target: number, start = 0): SavedScheduleSnapshot {
  const week: SavedScheduleSnapshot = {};
  for (const day of days) {
    week[day] = {};
    MEAL_TIME_WINDOWS.forEach(({ slot, caloriePct }, index) => {
      const meal = chooseMeal(foods, slot, target * caloriePct, start + day + index);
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

export function suggestMealReplacements(foods: Food[], items: Meal[], current: Meal) {
  const original = foods.find(food => food.id === current.food_id);
  if (!original) return [];
  const occupied = new Set(items.map(item => item.food_id));
  return foods
    .filter(food => !occupied.has(food.id) && roleOf(food) === roleOf(original) && food.calories <= original.calories)
    .sort((a, b) => b.calories - a.calories || a.name.localeCompare(b.name, 'vi'));
}

export function replaceMeal(week: SavedScheduleSnapshot, day: number, slot: MealSlot, oldId: string, foodId: string, foods: Food[]) {
  const items = week[day]?.[slot] ?? [];
  const current = items.find(item => item.food_id === oldId);
  if (!current || !suggestMealReplacements(foods, items, current).some(food => food.id === foodId)) {
    throw new Error('Món thay thế không còn phù hợp. Hãy mở lại danh sách gợi ý.');
  }
  return { ...week, [day]: { ...week[day], [slot]: items.map(item =>
    item.food_id === oldId ? { ...item, food_id: foodId } : item) } };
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
