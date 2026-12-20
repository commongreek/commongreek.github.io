import type { RoutineStep } from "../types/store";
import { localDate } from "./ids";

/** Mark a step of today's routine done (once; the first time stays). */
export async function markStepDone(step: RoutineStep): Promise<void> {
  const { db } = await import("./db");
  const now = new Date();
  const date = localDate(now);
  await db.transaction("rw", db.routine, async () => {
    const day = (await db.routine.get(date)) ?? { date, done: {}, passagesRead: [] };
    if (!day.done[step]) await db.routine.put({ ...day, done: { ...day.done, [step]: now } });
  });
}
