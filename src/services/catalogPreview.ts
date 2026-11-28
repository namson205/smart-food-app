import { listFoods } from './foodService';
import { changeNotebook } from '../store/auth';
import type { SavedScheduleSnapshot } from '../types/models';

// The SQL seed and the live DB use different ids for the same dishes.
// Preserve saved meals when the demo notebook first switches to the team catalog.
export async function refreshCatalog() {
  const foods = await listFoods();
  await changeNotebook(book => {
    if (book.source === 'supabase') return { ...book, foods };
    const ids = new Map<string, string>();
    for (const sample of book.foods) {
      const live = foods.find(f => f.name === sample.name && f.category === sample.category);
      if (live) ids.set(sample.id, live.id);
    }
    function migrate(week: SavedScheduleSnapshot): SavedScheduleSnapshot {
      const next: SavedScheduleSnapshot = {};
      for (const [day, meals] of Object.entries(week)) {
        next[day] = {};
        for (const slot of Object.keys(meals) as (keyof typeof meals)[]) {
          const meal = meals[slot];
          if (meal) next[day][slot] = { ...meal, food_id: ids.get(meal.food_id) ?? meal.food_id };
        }
      }
      return next;
    }
    return { ...book, foods, source: 'supabase', week: migrate(book.week),
      favorites: book.favorites.map(id => ids.get(id) ?? id),
      plans: book.plans.map(plan => ({ ...plan, week: migrate(plan.week) })) };
  });
}
