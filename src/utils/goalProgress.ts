import { MEAL_TIME_WINDOWS, type MealSlot } from '../types/models';

const milestonesPerDay = MEAL_TIME_WINDOWS.length;

function firstMilestoneOfDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000 * milestonesPerDay;
}

function parseStart(value: string | undefined) {
  const date = value ? new Date(value) : null;
  return date && Number.isFinite(date.getTime()) ? date : null;
}

export function addCalendarDays(date: Date, days: number) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days, date.getHours());
}

export function getScheduleRange(appliedAt?: string, weeks?: number) {
  const start = getFirstScheduledMeal(appliedAt);
  const end = start && weeks && Number.isInteger(weeks) && weeks > 0 ? addCalendarDays(start, weeks * 7) : null;
  return { start, end: end && Number.isFinite(end.getTime()) ? end : null };
}

export function getEligibleMealSlots(date: Date, appliedAt?: string, weeks?: number) {
  const { start, end } = getScheduleRange(appliedAt, weeks);
  return new Set(MEAL_TIME_WINDOWS.filter(({ startHour }) => {
    const meal = new Date(date.getFullYear(), date.getMonth(), date.getDate(), startHour);
    return start && meal >= start && (!end || meal < end);
  }).map(({ slot }) => slot));
}

export function getFirstScheduledMeal(appliedAt?: string) {
  const start = parseStart(appliedAt);
  if (!start) return null;
  for (const { startHour } of MEAL_TIME_WINDOWS) {
    const meal = new Date(start.getFullYear(), start.getMonth(), start.getDate(), startHour);
    if (meal >= start) return meal;
  }
  return new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1, MEAL_TIME_WINDOWS[0].startHour);
}

export function getTrackedMeals<T>(meals: Partial<Record<MealSlot, T>>, now: Date, appliedAt?: string, weeks?: number) {
  const tracked: Partial<Record<MealSlot, T>> = {};
  for (const slot of getEligibleMealSlots(now, appliedAt, weeks)) {
    if (meals[slot] !== undefined) tracked[slot] = meals[slot];
  }
  return tracked;
}

export function getGoalProgress(now: Date, appliedAt: string | undefined, targetWeeks: number) {
  const start = getFirstScheduledMeal(appliedAt);
  if (!start) return { today: null, week: null, goal: null };

  const day = firstMilestoneOfDay(now);
  const first = firstMilestoneOfDay(start) + MEAL_TIME_WINDOWS.findIndex(window => window.startHour === start.getHours());
  const passed = day + MEAL_TIME_WINDOWS.filter(({ startHour }) => now.getHours() >= startHour + 1).length;

  // The first checkpoint starts the clock. A full week ends at the same checkpoint seven days later.
  const weekTotal = 7 * milestonesPerDay;
  const goalTotal = targetWeeks * weekTotal;
  const validGoal = Number.isSafeInteger(goalTotal) && goalTotal > 0;
  const elapsed = Math.min(validGoal ? goalTotal : Infinity, Math.max(0, passed - first - 1));
  const weekElapsed = elapsed > 0 ? (elapsed - 1) % weekTotal + 1 : 0;
  const todaySlots = getEligibleMealSlots(now, appliedAt, targetWeeks);
  const completedToday = MEAL_TIME_WINDOWS.filter(({ slot, startHour }) =>
    todaySlots.has(slot) && now.getHours() >= startHour + 1,
  ).length;
  return {
    today: todaySlots.size ? { completed: completedToday, total: todaySlots.size } : null,
    week: { completed: weekElapsed, total: weekTotal },
    goal: validGoal ? { completed: elapsed, total: goalTotal } : null,
  };
}
