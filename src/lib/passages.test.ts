import { describe, expect, it } from "vitest";
import type { BookId, PassageEntry } from "../types/data";
import type { RoutineDay } from "../types/store";
import {
  coverage,
  coverageLabel,
  formatRef,
  idOf,
  passageLemmas,
  readingOrder,
  suggest,
  type SuggestInput,
} from "./passages";

const p = (book: BookId, c: number, v1: number, v2: number): PassageEntry => [
  book,
  c,
  v1,
  c,
  v2,
  10,
  [],
];

describe("passage data", () => {
  // ranks 2 (×6), 5 (×3), 9 (×1), stored as steps 2, 3, 4
  const entry: PassageEntry = ["John", 1, 1, 1, 5, 10, [2, 6, 3, 3, 4, 1]];

  it("turns rank steps back into ranks", () => {
    expect(passageLemmas(entry)).toEqual([
      [2, 6],
      [5, 3],
      [9, 1],
    ]);
  });

  it("counts known words and new lemmas", () => {
    const c = coverage(entry, (rank) => rank < 6);
    expect(c).toEqual({ share: 0.9, unknown: 1 });
    expect(coverageLabel(c)).toBe("90% known · 1 new");
    expect(coverageLabel({ share: 0.949, unknown: 3 })).toBe("94% known · 3 new");
  });

  it("formats references", () => {
    expect(formatRef({ book: "John", start: [1, 1], end: [1, 5] }, "John")).toBe("John 1:1–5");
    expect(formatRef({ book: "John", start: [1, 35], end: [2, 3] }, "John")).toBe("John 1:35–2:3");
    expect(formatRef({ book: "Jude", start: [1, 3], end: [1, 3] }, "Jude")).toBe("Jude 1:3");
  });
});

describe("suggest", () => {
  const passages = [
    p("John", 1, 1, 5),
    p("John", 1, 6, 9),
    p("1John", 1, 1, 4),
    p("1John", 1, 5, 7),
    p("Mark", 1, 1, 8),
  ];
  const order = readingOrder(["John", "1John", "Mark"]);
  const id = (i: number) => idOf(passages[i] ?? p("John", 9, 9, 9));
  const day = (date: string, ...read: number[]): RoutineDay => ({
    date,
    done: {},
    passagesRead: read.map(id),
  });
  const base = (
    days: RoutineDay[],
    share: (e: PassageEntry) => number = () => 1,
  ): SuggestInput => ({
    passages,
    order,
    days,
    today: "2026-12-20",
    coverageOf: share,
  });

  it("starts with the plan's first book", () => {
    expect(order.slice(0, 3)).toEqual(["1John", "John", "Mark"]);
    expect(suggest(base([]))).toEqual({ reread: undefined, next: id(2), easier: undefined });
  });

  it("re-reads yesterday's passage, then goes on in reading order", () => {
    const s = suggest(base([day("2026-12-18", 2), day("2026-12-19", 3)]));
    expect(s.reread).toBe(id(3));
    expect(s.next).toBe(id(0)); // 1 John is finished: John comes next
  });

  it("drops the re-read once it is done today", () => {
    const s = suggest(base([day("2026-12-19", 2), day("2026-12-20", 2)]));
    expect(s.reread).toBeUndefined();
    expect(s.next).toBe(id(3));
  });

  it("offers the nearest unread passage at 95% when the next one is under it", () => {
    const share = (e: PassageEntry) => (e[0] === "Mark" ? 0.97 : 0.8);
    expect(suggest(base([], share)).easier).toEqual({ id: id(4), reachesTarget: true });
  });

  it("looks for easier passages only in the plan's books and the current book", () => {
    const withLuke = [...passages, p("Luke", 3, 23, 38)];
    const share = (e: PassageEntry) => (e[0] === "Luke" ? 0.99 : 0.5);
    const s = suggest({
      ...base([], share),
      passages: withLuke,
      order: readingOrder(["John", "1John", "Mark", "Luke"]),
    });
    expect(s.easier?.id).not.toBe(idOf(p("Luke", 3, 23, 38)));
  });

  it("offers the best passage in the plan's books when none reaches 95%", () => {
    const share = (e: PassageEntry) => (idOf(e) === id(1) ? 0.9 : 0.5);
    expect(suggest(base([], share)).easier).toEqual({ id: id(1), reachesTarget: false });
  });
});
