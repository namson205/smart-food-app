import { MEAL_TIME_WINDOWS } from '../types/models';
import { getCompletedAndCurrentSlots } from './nutritionCalculator';

const milestonesPerDay = MEAL_TIME_WINDOWS.length;

function calendarDay(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function getGoalProgress(now: Date, createdAt: string | undefined, targetWeeks: number) {
  const completed = getCompletedAndCurrentSlots(now.getHours()).completedSlots.length;
  const daysSinceMonday = (now.getDay() + 6) % 7;
  const start = createdAt ? new Date(createdAt) : null;
  const goalTotal = targetWeeks * 7 * milestonesPerDay;
  const goal = start && Number.isFinite(start.getTime()) && Number.isInteger(goalTotal) && goalTotal > 0
    ? {
        completed: Math.max(0, Math.min(goalTotal, (calendarDay(now) - calendarDay(start)) * milestonesPerDay + completed)),
        total: goalTotal,
      }
    : null;

  return {
    today: { completed, total: milestonesPerDay },
    week: { completed: daysSinceMonday * milestonesPerDay + completed, total: 7 * milestonesPerDay },
    goal,
  };
}
