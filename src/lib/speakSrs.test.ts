import { describe, expect, it } from "vitest";
import type { Passage, PassageRef } from "../types/store";
import { localDate } from "./ids";
import { createSpeakScheduler, dueLabel, nextDates, rateTake, type TakeGrade } from "./speakSrs";
import { duePassages, speakQueue, takesToDelete } from "./speakQueue";

const ref: PassageRef = { book: "John", start: [1, 1], end: [1, 5] };
const OKAY = 3 as TakeGrade;
const SMOOTH = 4 as TakeGrade;
const STUMBLED = 2 as TakeGrade;

/** Speak the passage on each due day with these ratings; returns the gaps in days. */
async function gaps(grades: TakeGrade[]): Promise<number[]> {
  const s = await createSpeakScheduler({ fuzz: false });
  let now = new Date("2026-12-20T19:30:00");
  let passage: Passage | undefined;
  const out: number[] = [];
  for (const g of grades) {
    passage = rateTake(s, passage, ref, g, now).passage;
    const due = passage.dueAt;
    expect(due.getHours()).toBe(0); // due on a day, from midnight
    out.push(Math.round((due.getTime() - new Date(localDate(now)).getTime()) / 86_400_000));
    now = new Date(due.getTime() + 8 * 3_600_000); // spoken at 8 am on the due day
  }
  return out;
}

describe("spaced speaking", () => {
  it("brings an Okay passage back after roughly 1, 3, 7, 21, 60 days", async () => {
    const g = await gaps([OKAY, OKAY, OKAY, OKAY, OKAY, OKAY]);
    expect(g[0]).toBe(1);
    expect(g[1]).toBeGreaterThanOrEqual(3);
    expect(g[1]).toBeLessThanOrEqual(5);
    expect(g[2]).toBeGreaterThanOrEqual(7);
    expect(g[2]).toBeLessThanOrEqual(14);
    expect(g[3]).toBeGreaterThanOrEqual(18);
    expect(g[3]).toBeLessThanOrEqual(30);
    expect(g.at(-1)).toBeLessThanOrEqual(60);
  });

  it("brings a Stumbled passage back tomorrow", async () => {
    expect(await gaps([STUMBLED, STUMBLED, STUMBLED])).toEqual([1, 1, 1]);
    const afterGood = await gaps([OKAY, OKAY, OKAY, STUMBLED]);
    expect(afterGood.at(-1)).toBe(1);
    // and it builds up again after that
    const back = await gaps([OKAY, OKAY, STUMBLED, OKAY, OKAY, OKAY]);
    expect(back.slice(2)).toEqual([1, ...back.slice(3)]);
    expect(back.at(-1)).toBeGreaterThan(2);
  });

  it("spaces Smooth further than Okay, never past 60 days", async () => {
    const smooth = await gaps([SMOOTH, SMOOTH, SMOOTH, SMOOTH]);
    const okay = await gaps([OKAY, OKAY, OKAY, OKAY]);
    expect(smooth[0]).toBeGreaterThan(okay[0] ?? 0);
    expect(Math.max(...smooth)).toBeLessThanOrEqual(60);
  });

  it("shows the next date for each rating", async () => {
    const s = await createSpeakScheduler({ fuzz: false });
    const now = new Date("2026-12-20T19:30:00");
    const dates = nextDates(s, undefined, ref, now);
    expect(dueLabel(dates.get(STUMBLED) ?? now, now)).toBe("tomorrow");
    expect((dates.get(SMOOTH)?.getTime() ?? 0) > (dates.get(OKAY)?.getTime() ?? 0)).toBe(true);
  });

  it("lists passages due today, earliest first", async () => {
    const s = await createSpeakScheduler({ fuzz: false });
    const day = (d: string) => new Date(`${d}T00:00:00`);
    const make = (id: string, due: string): Passage => ({
      ...rateTake(s, undefined, ref, OKAY, day("2026-12-01")).passage,
      id,
      dueAt: day(due),
    });
    const now = new Date("2026-12-20T07:00:00");
    const list = [make("b", "2026-12-20"), make("a", "2026-12-18"), make("c", "2026-12-21")];
    expect(duePassages(list, now).map((p) => p.id)).toEqual(["a", "b"]);
  });

  it("labels due dates in plain words", () => {
    const now = new Date("2026-12-20T19:30:00");
    expect(dueLabel(new Date("2026-12-21T00:00:00"), now)).toBe("tomorrow");
    expect(dueLabel(new Date("2026-12-24T00:00:00"), now)).toBe("in 4 days");
    expect(dueLabel(new Date("2027-01-10T00:00:00"), now)).toBe("in 3 weeks");
    expect(dueLabel(new Date("2027-02-18T00:00:00"), now)).toBe("in 2 months");
  });
});

describe("speakQueue", () => {
  const now = new Date("2026-12-20T07:00:00");
  const spokenOn = async (id: string, added: string, due: string): Promise<Passage> => {
    const s = await createSpeakScheduler({ fuzz: false });
    return {
      ...rateTake(s, undefined, ref, OKAY, new Date(added)).passage,
      id,
      added: new Date(added),
      dueAt: new Date(`${due}T00:00:00`),
    };
  };

  it("puts due passages first, then the latest passage read but not spoken", async () => {
    const spoken = [await spokenOn("A", "2026-12-10T08:00", "2026-12-20")];
    const queue = speakQueue({ spoken, now, read: ["A", "B", "C"], nextToRead: "D" });
    expect(queue).toEqual([
      { id: "A", kind: "due" },
      { id: "C", kind: "new" },
    ]);
  });

  it("falls back to the next passage to read", () => {
    expect(speakQueue({ spoken: [], now, read: [], nextToRead: "D" })).toEqual([
      { id: "D", kind: "new" },
    ]);
  });

  it("adds one new passage a day", async () => {
    const spoken = [await spokenOn("C", "2026-12-20T06:30", "2026-12-21")];
    expect(speakQueue({ spoken, now, read: ["B", "C"], nextToRead: "D" })).toEqual([]);
  });
});

describe("takesToDelete", () => {
  const take = (id: number, kind: "take" | "benchmark" = "take") => ({
    id,
    kind,
    created: new Date(2026, 11, id),
  });

  it("keeps the first take and the latest five", () => {
    const takes = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => take(i));
    expect(takesToDelete(takes)).toEqual([2, 3]);
    expect(takesToDelete(takes.slice(0, 6))).toEqual([]);
  });

  it("never deletes a benchmark", () => {
    const takes = [take(1), take(2, "benchmark"), ...[3, 4, 5, 6, 7, 8].map((i) => take(i))];
    expect(takesToDelete(takes)).toEqual([3]);
  });
});
