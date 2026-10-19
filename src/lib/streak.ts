import { addDays } from "./journal";

/**
 * A day counts toward the streak when every habit was ticked that day.
 * Today only counts once it is complete; an unfinished today doesn't break
 * the streak (it starts counting from yesterday).
 */
export function computeStreak(
  completeDays: Set<string>,
  today: string,
): number {
  let day = completeDays.has(today) ? today : addDays(today, -1);
  let streak = 0;
  while (completeDays.has(day)) {
    streak++;
    day = addDays(day, -1);
  }
  return streak;
}
