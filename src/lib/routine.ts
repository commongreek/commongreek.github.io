import type { RoutineDay, RoutineStep } from "../types/store";
import { localDate } from "./ids";

/** The daily routine, in order (docs/plan.md, "Daily routine"; names from docs/design.md). */
export const STEPS: readonly { id: RoutineStep; name: string; minutes: number }[] = [
  { id: "vocab", name: "Vocab review", minutes: 7 },
  { id: "speak", name: "Speak along", minutes: 5 },
  { id: "read", name: "Read", minutes: 8 },
  { id: "retell", name: "Retell", minutes: 5 },
  { id: "grammar", name: "Grammar point", minutes: 3 },
];

export type StepState = "done" | "next" | "todo";

/** Each step's state today: done, the next one to do, or still to do. */
export function stepStates(day: RoutineDay | undefined): Map<RoutineStep, StepState> {
  const states = new Map<RoutineStep, StepState>();
  let nextFound = false;
  for (const step of STEPS) {
    if (day?.done[step.id]) states.set(step.id, "done");
    else {
      states.set(step.id, nextFound ? "todo" : "next");
      nextFound = true;
    }
  }
  return states;
}

export function doneCount(day: RoutineDay | undefined): number {
  return STEPS.filter((s) => day?.done[s.id]).length;
}

export function isComplete(day: RoutineDay | undefined): boolean {
  return doneCount(day) === STEPS.length;
}

/** Minutes for the steps not done yet. */
export function minutesLeft(day: RoutineDay | undefined): number {
  return STEPS.filter((s) => !day?.done[s.id]).reduce((sum, s) => sum + s.minutes, 0);
}

/** "2 of 5 done · about 16 min left", or "All 5 done" */
export function progressLabel(day: RoutineDay | undefined): string {
  const done = doneCount(day);
  if (done === STEPS.length) return `All ${STEPS.length} done`;
  return `${done} of ${STEPS.length} done · about ${minutesLeft(day)} min left`;
}

function addDays(date: string, n: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return localDate(new Date(y ?? 0, (m ?? 1) - 1, (d ?? 1) + n));
}

/**
 * Days in a row with the whole routine done, up to today. Today counts once it is
 * complete; until then the streak is the run that ended yesterday (it is not broken yet).
 */
export function streak(days: RoutineDay[], today: string): number {
  const complete = new Set(days.filter(isComplete).map((d) => d.date));
  let date = complete.has(today) ? today : addDays(today, -1);
  let count = 0;
  while (complete.has(date)) {
    count++;
    date = addDays(date, -1);
  }
  return count;
}

/** The dates of the week (Monday to Sunday) that holds `today`. */
export function weekOf(today: string): string[] {
  const [y, m, d] = today.split("-").map(Number);
  const weekday = (new Date(y ?? 0, (m ?? 1) - 1, d ?? 1).getDay() + 6) % 7; // Monday = 0
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - weekday));
}

/** The next monthly benchmark day: the 1st of the month (today if it is the 1st). */
export function nextBenchmark(today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  if (d === 1) return today;
  return localDate(new Date(y ?? 0, m ?? 1, 1));
}
