import { Rating } from "ts-fsrs";
import { beforeAll, describe, expect, it } from "vitest";
import type { StudyCard } from "../types/store";
import {
  buildQueue,
  createScheduler,
  formatInterval,
  grade,
  intervals,
  newCard,
  repeatsToday,
  type Scheduler,
} from "./srs";

let scheduler: Scheduler;
beforeAll(async () => {
  scheduler = await createScheduler({ fuzz: false });
});

const at = (iso: string) => new Date(iso);
const minutes = (d: Date, m: number) => new Date(d.getTime() + m * 60_000);

describe("formatInterval", () => {
  const t = at("2026-12-20T10:00:00");
  it("gives short plain labels", () => {
    expect(formatInterval(t, t)).toBe("now");
    expect(formatInterval(t, minutes(t, 1))).toBe("1 min");
    expect(formatInterval(t, minutes(t, 10))).toBe("10 min");
    expect(formatInterval(t, minutes(t, 14 * 60))).toBe("14 h");
    expect(formatInterval(t, minutes(t, 23.9 * 60))).toBe("1 day");
    expect(formatInterval(t, minutes(t, 26 * 60))).toBe("1 day");
    expect(formatInterval(t, minutes(t, 5 * 1440))).toBe("5 days");
    expect(formatInterval(t, minutes(t, 54 * 1440))).toBe("2 months");
    expect(formatInterval(t, minutes(t, 400 * 1440))).toBe("1 year");
    expect(formatInterval(t, minutes(t, 800 * 1440))).toBe("2.2 years");
  });
});

describe("scheduling a card", () => {
  const now = at("2026-12-20T10:00:00");

  it("makes a new card due now, keeping our id fields", () => {
    const card = newCard(scheduler, "lemma", "λόγος", now);
    expect(card).toMatchObject({
      id: "lemma:λόγος",
      kind: "lemma",
      key: "λόγος",
      added: now,
      reps: 0,
    });
    expect(card.dueAt.getTime()).toBe(now.getTime());
  });

  it("shows a longer interval for each better answer", () => {
    const labels = intervals(scheduler, newCard(scheduler, "lemma", "λόγος", now), now);
    expect([...labels.keys()]).toEqual([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy]);
    expect(labels.get(Rating.Again)).toBe("1 min");
    expect(labels.get(Rating.Good)).toMatch(/days?$/);
  });

  it("moves the due date and logs the review", () => {
    const card = newCard(scheduler, "lemma", "λόγος", now);
    const { card: next, log } = grade(scheduler, card, Rating.Good, now);
    expect(next.id).toBe("lemma:λόγος");
    expect(next.reps).toBe(1);
    expect(next.dueAt.getTime()).toBeGreaterThan(now.getTime() + 24 * 3600_000);
    expect(log.rating).toBe(Rating.Good);
    expect(log.reviewTime.getTime()).toBe(now.getTime());
  });

  it("brings a forgotten card back in the same session", () => {
    const card = newCard(scheduler, "lemma", "λόγος", now);
    const { card: next } = grade(scheduler, card, Rating.Again, now);
    expect(next.dueAt.getTime() - now.getTime()).toBeLessThanOrEqual(10 * 60_000);
    expect(repeatsToday(next, now)).toBe(true);
    expect(repeatsToday(grade(scheduler, card, Rating.Good, now).card, now)).toBe(false);
  });
});

describe("buildQueue", () => {
  const now = at("2026-12-20T10:00:00");
  const yesterday = at("2026-12-19T09:00:00");
  const card = (
    key: string,
    added: Date,
    dueAt: Date,
    extra: Partial<StudyCard> = {},
  ): StudyCard => ({
    ...newCard(scheduler, "lemma", key, added),
    dueAt,
    ...extra,
  });
  const order = ["ὁ", "καί", "αὐτός", "σύ", "δέ", "ἐν", "ἐγώ", "εἰμί", "λέγω", "εἰς"];
  const base = { now, lemmaOrder: order, letterOrder: [], newCardsPerDay: 3, newLettersPerDay: 0 };

  it("puts due cards first, earliest first, and skips cards not yet due or retired", () => {
    const cards = [
      card("καί", yesterday, minutes(now, -5)),
      card("ὁ", yesterday, minutes(now, -60)),
      card("αὐτός", yesterday, minutes(now, 60)),
      card("σύ", yesterday, minutes(now, -1), { retired: true }),
    ];
    expect(buildQueue({ ...base, cards }).due.map((c) => c.key)).toEqual(["ὁ", "καί"]);
  });

  it("adds new lemmas in frequency order, skipping ones already in the deck", () => {
    const cards = [card("ὁ", yesterday, minutes(now, 60))];
    expect(buildQueue({ ...base, cards }).newKeys.map((n) => n.key)).toEqual([
      "καί",
      "αὐτός",
      "σύ",
    ]);
  });

  it("counts cards added today against the daily limit", () => {
    const cards = [
      card("ὁ", minutes(now, -30), minutes(now, 60)),
      card("καί", minutes(now, -30), minutes(now, 60)),
    ];
    expect(buildQueue({ ...base, cards }).newKeys.map((n) => n.key)).toEqual(["αὐτός"]);
  });

  it("puts new letters before new words while the letter deck is on", () => {
    const q = buildQueue({ ...base, cards: [], letterOrder: ["α", "β", "γ"], newLettersPerDay: 2 });
    expect(q.newKeys).toEqual([
      { kind: "letter", key: "α" },
      { kind: "letter", key: "β" },
      { kind: "lemma", key: "ὁ" },
      { kind: "lemma", key: "καί" },
      { kind: "lemma", key: "αὐτός" },
    ]);
  });
});
