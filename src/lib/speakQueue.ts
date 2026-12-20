// Which spoken passages to do today, and which old takes to delete. No scheduler code
// here, so the Today screen can use it without loading ts-fsrs.
import type { Passage } from "../types/store";

/** Local midnight at the start of `date`'s day. */
export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addDays(date: Date, n: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
}

/** Spoken passages due today (or earlier), earliest first. */
export function duePassages(passages: Passage[], now: Date): Passage[] {
  const end = addDays(startOfDay(now), 1).getTime();
  return passages
    .filter((p) => p.dueAt.getTime() < end)
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
}

export interface QueueItem {
  id: string;
  /** Due for review, or new today. */
  kind: "due" | "new";
}

export interface SpeakQueueInput {
  spoken: Passage[];
  now: Date;
  /** Passage ids read, oldest first (from the routine log). */
  read: string[];
  /** The next passage to read, if nothing read is left to speak. */
  nextToRead: string | undefined;
}

/**
 * Today's Speak along: passages due first, then one new passage a day. The new one is
 * the latest passage you read and have not spoken yet (you know its words), else the
 * next one to read.
 */
export function speakQueue({ spoken, now, read, nextToRead }: SpeakQueueInput): QueueItem[] {
  const queue: QueueItem[] = duePassages(spoken, now).map((p) => ({ id: p.id, kind: "due" }));
  const today = startOfDay(now).getTime();
  const addedToday = spoken.some((p) => startOfDay(p.added).getTime() === today);
  if (!addedToday) {
    const known = new Set(spoken.map((p) => p.id));
    const fresh = [...read].reverse().find((id) => !known.has(id)) ?? nextToRead;
    if (fresh && !known.has(fresh)) queue.push({ id: fresh, kind: "new" });
  }
  return queue;
}

/** Takes to keep per passage: the first one, and the latest few. Benchmarks are always kept. */
export const KEEP_LATEST_TAKES = 5;

/** Ids of a passage's takes to delete, so storage does not grow without end. */
export function takesToDelete(
  takes: { id?: number; kind: "take" | "benchmark"; created: Date }[],
): number[] {
  const ordinary = takes
    .filter((t) => t.kind === "take" && t.id !== undefined)
    .sort((a, b) => a.created.getTime() - b.created.getTime());
  return ordinary.slice(1, Math.max(1, ordinary.length - KEEP_LATEST_TAKES)).map((t) => t.id ?? -1);
}
