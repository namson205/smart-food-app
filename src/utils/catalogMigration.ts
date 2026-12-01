import type { Food, SavedScheduleSnapshot } from '../types/models';
import type { Notebook } from '../store/auth';

export function reconnectSavedFoods(book: Notebook, foods: Food[]): Notebook {
  const ids = new Map<string, string>();
  for (const previous of book.foods) {
    if (!previous.id.startsWith('sample-')) continue;
    const live = foods.find(food => food.name === previous.name && food.category === previous.category);
    if (live) ids.set(previous.id, live.id);
  }
  if (!ids.size) return { ...book, foods };

  function migrate(week: SavedScheduleSnapshot): SavedScheduleSnapshot {
    const next: SavedScheduleSnapshot = {};
    for (const [day, meals] of Object.entries(week)) {
      next[day] = {};
      for (const slot of Object.keys(meals) as (keyof typeof meals)[]) {
        const meal = meals[slot];
        if (meal) next[day][slot] = meal.map(item => ({ ...item, food_id: ids.get(item.food_id) ?? item.food_id }));
      }
    }
    return next;
  }
  return { ...book, foods, week: migrate(book.week),
    favorites: [...new Set(book.favorites.map(id => ids.get(id) ?? id))],
    plans: book.plans.map(plan => ({ ...plan, week: migrate(plan.week) })) };
}
