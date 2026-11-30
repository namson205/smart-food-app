import type { Food, MealSlot, SavedScheduleSnapshot } from '../types/models';
import { MEAL_TIME_WINDOWS } from '../types/models';

export const days = [2, 3, 4, 5, 6, 7, 8] as const;
export type Meal = { food_id: string; servings: number };

export function makeWeek(foods: Food[], target: number, start = 0): SavedScheduleSnapshot {
  const week: SavedScheduleSnapshot = {};
  const available = foods.filter(food => food.calories > 0);
  if (!available.length) return week;
  for (const day of days) {
    week[day] = {};
    MEAL_TIME_WINDOWS.forEach(({ slot, caloriePct }, index) => {
      const kcal = target * caloriePct;
      const choices = [...available].sort((a, b) => Math.abs(a.calories - kcal) - Math.abs(b.calories - kcal)).slice(0, 4);
      const food = choices[(start + day + index) % choices.length];
      week[day][slot] = { food_id: food.id, servings: Math.max(0.5, Math.round(kcal / food.calories * 2) / 2) };
    });
  }
  return week;
}

export function changeMeal(week: SavedScheduleSnapshot, day: number, slot: MealSlot, meal: Meal | null) {
  const meals = { ...week[day] };
  if (meal) meals[slot] = meal;
  else delete meals[slot];
  return { ...week, [day]: meals };
}

export function dayMeals(week: SavedScheduleSnapshot, day: number, foods: Food[]) {
  const result: Partial<Record<MealSlot, { food: Food; servings: number }>> = {};
  for (const { slot } of MEAL_TIME_WINDOWS) {
    const meal = week[day]?.[slot];
    const food = meal && foods.find(item => item.id === meal.food_id);
    if (food && meal) result[slot] = { food, servings: meal.servings };
  }
  return result;
}

export function nutritionForDay(week: SavedScheduleSnapshot, day: number, foods: Food[]) {
  const totals = { calories: 0, protein: 0, carbs: 0, fat: 0 };
  for (const { food, servings } of Object.values(dayMeals(week, day, foods))) {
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
