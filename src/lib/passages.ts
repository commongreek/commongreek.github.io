import type { BookId, PassageEntry } from "../types/data";
import type { PassageRef, RoutineDay } from "../types/store";
import { passageId } from "./ids";

/** Coverage needed for a passage to be suggested: research says readers need 95–98%. */
export const TARGET_COVERAGE = 0.95;

/** Reading order: the plan's first-year books first (docs/plan.md), then the rest of the NT. */
export const PLAN_BOOKS: readonly BookId[] = ["1John", "John", "Mark"];

export function readingOrder(books: readonly BookId[]): BookId[] {
  return [...PLAN_BOOKS, ...books.filter((b) => !PLAN_BOOKS.includes(b))];
}

export function refOf(entry: PassageEntry): PassageRef {
  return { book: entry[0], start: [entry[1], entry[2]], end: [entry[3], entry[4]] };
}

export function idOf(entry: PassageEntry): string {
  return passageId(refOf(entry));
}

/** "John 1:1–5", or "John 1:35–2:3" across chapters. */
export function formatRef({ start, end }: PassageRef, bookName: string): string {
  const [c1, v1] = start;
  const [c2, v2] = end;
  if (c1 === c2) return v1 === v2 ? `${bookName} ${c1}:${v1}` : `${bookName} ${c1}:${v1}–${v2}`;
  return `${bookName} ${c1}:${v1}–${c2}:${v2}`;
}

/** The passage's lemmas as [rank in lexicon.entries, count] (the file stores rank steps). */
export function passageLemmas(entry: PassageEntry): [rank: number, count: number][] {
  const out: [number, number][] = [];
  const data = entry[6];
  let rank = 0;
  for (let i = 0; i + 1 < data.length; i += 2) {
    rank += data[i] ?? 0;
    out.push([rank, data[i + 1] ?? 0]);
  }
  return out;
}

export interface Coverage {
  /** Share of the passage's words whose lemma is known, 0–1. */
  share: number;
  /** Lemmas in the passage that are not known yet. */
  unknown: number;
}

export function coverage(entry: PassageEntry, isKnown: (rank: number) => boolean): Coverage {
  let known = 0;
  let unknown = 0;
  for (const [rank, count] of passageLemmas(entry)) {
    if (isKnown(rank)) known += count;
    else unknown++;
  }
  return { share: entry[5] === 0 ? 1 : known / entry[5], unknown };
}

/** "96% known · 2 new". Rounds down, so 94.6% never shows as 95%. */
export function coverageLabel({ share, unknown }: Coverage): string {
  return `${Math.floor(share * 100)}% known · ${unknown} new`;
}

export interface Suggestion {
  /** Yesterday's passage, if it is not re-read yet today. */
  reread: string | undefined;
  /** The next passage in reading order. */
  next: string;
  /** When `next` is under the target: the nearest unread passage in the plan's books (and
   * the current book) at or over it, or if none is, the one with the best coverage. */
  easier: { id: string; reachesTarget: boolean } | undefined;
}

export interface SuggestInput {
  /** All passages, in book order (passages.json). */
  passages: PassageEntry[];
  /** Book ids in reading order (readingOrder()). */
  order: BookId[];
  /** Days with reading, any order. */
  days: RoutineDay[];
  /** Today, "YYYY-MM-DD". */
  today: string;
  coverageOf: (entry: PassageEntry) => number;
}

export function suggest({ passages, order, days, today, coverageOf }: SuggestInput): Suggestion {
  const sorted = [...days]
    .filter((d) => d.passagesRead.length > 0)
    .sort((a, b) => a.date.localeCompare(b.date));
  const read = new Set(sorted.flatMap((d) => d.passagesRead));
  const readToday = sorted.find((d) => d.date === today)?.passagesRead ?? [];
  const yesterday = sorted
    .filter((d) => d.date < today)
    .pop()
    ?.passagesRead.at(-1);
  const reread = yesterday && !readToday.includes(yesterday) ? yesterday : undefined;

  // Passages in reading order: the plan's books first.
  const byBook = new Map<BookId, PassageEntry[]>();
  for (const p of passages) byBook.set(p[0], [...(byBook.get(p[0]) ?? []), p]);
  const ordered = order.flatMap((b) => byBook.get(b) ?? []);
  const ids = ordered.map(idOf);
  if (ordered.length === 0) throw new Error("No passages");

  const last = sorted.at(-1)?.passagesRead.at(-1);
  const lastIndex = last === undefined ? -1 : ids.indexOf(last);
  const nextIndex = (lastIndex + 1) % ordered.length;
  const next = ids[nextIndex] ?? ids[0] ?? "";
  const nextEntry = ordered[nextIndex];
  if (!nextEntry || coverageOf(nextEntry) >= TARGET_COVERAGE)
    return { reread, next, easier: undefined };

  // Only the plan's books and the book being read: other books (a genealogy full of
  // names, say) can reach 95% without being good reading.
  const allowed = (book: BookId) => PLAN_BOOKS.includes(book) || book === nextEntry[0];

  // The nearest unread passage at the target, looking forward from `next`.
  for (let k = 1; k < ordered.length; k++) {
    const i = (nextIndex + k) % ordered.length;
    const entry = ordered[i];
    const id = ids[i];
    if (entry && id && allowed(entry[0]) && !read.has(id) && coverageOf(entry) >= TARGET_COVERAGE)
      return { reread, next, easier: { id, reachesTarget: true } };
  }

  // None reaches it: the best unread passage in those books.
  let best: { id: string; share: number } | undefined;
  ordered.forEach((entry, i) => {
    const id = ids[i];
    if (!id || id === next || read.has(id) || !allowed(entry[0])) return;
    const share = coverageOf(entry);
    if (!best || share > best.share) best = { id, share };
  });
  return { reread, next, easier: best && { id: best.id, reachesTarget: false } };
}
