import { signal } from "@preact/signals";
import { localDate } from "../../lib/ids";
import { suggest } from "../../lib/passages";
import { speakQueue, type QueueItem } from "../../lib/speakQueue";
import type { Passage, Recording } from "../../types/store";
import { coverageOf, data, days } from "../read/readState";

// Spoken passages and today's queue. No scheduler code here, so Today can use it too.

/** Spoken passages by id. */
export const spoken = signal<Map<string, Passage>>(new Map());

const store = () => import("../../lib/db").then((m) => m.db);

export async function loadSpoken(): Promise<void> {
  const db = await store();
  spoken.value = new Map((await db.passages.toArray()).map((p) => [p.id, p]));
}

/** Today's queue: due passages, then one new one. */
export function todaysQueue(): QueueItem[] {
  const d = data.value;
  if (!d) return [];
  const now = new Date();
  const next = suggest({
    passages: d.passages,
    order: d.order,
    days: days.value,
    today: localDate(now),
    coverageOf: (e) => coverageOf(e).share,
  }).next;
  const read = [...days.value]
    .sort((a, b) => a.date.localeCompare(b.date))
    .flatMap((x) => x.passagesRead);
  return speakQueue({ spoken: [...spoken.value.values()], now, read, nextToRead: next });
}

/** The latest take of a passage, if any. */
export async function lastTake(passageId: string): Promise<Recording | undefined> {
  const db = await store();
  const takes = await db.recordings.where("passageId").equals(passageId).sortBy("created");
  return takes.at(-1);
}

/** "today", "yesterday", "3 days ago", or a date. */
export function agoLabel(date: Date, now = new Date()): string {
  const days = Math.round(
    (new Date(localDate(now)).getTime() - new Date(localDate(date)).getTime()) / 86_400_000,
  );
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 14) return `${days} days ago`;
  return `on ${date.toLocaleDateString("en", { day: "numeric", month: "long" })}`;
}
