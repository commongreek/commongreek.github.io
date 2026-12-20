import { describe, expect, it } from "vitest";
import type { RoutineDay, RoutineStep } from "../types/store";
import { minutesLeft, nextBenchmark, progressLabel, stepStates, streak, weekOf } from "./routine";

const t = new Date("2026-12-20T09:00:00");
const day = (date: string, ...done: RoutineStep[]): RoutineDay => ({
  date,
  done: Object.fromEntries(done.map((s) => [s, t])),
  passagesRead: [],
});
const all: RoutineStep[] = ["vocab", "speak", "read", "retell", "grammar"];

describe("today's steps", () => {
  it("marks done steps, the first open step as next, and the rest as to do", () => {
    const states = stepStates(day("2026-12-20", "vocab", "read"));
    expect([...states.values()]).toEqual(["done", "next", "done", "todo", "todo"]);
    expect([...stepStates(undefined).values()]).toEqual(["next", "todo", "todo", "todo", "todo"]);
  });

  it("adds up the minutes left", () => {
    expect(minutesLeft(undefined)).toBe(28);
    expect(progressLabel(day("2026-12-20", "vocab", "speak"))).toBe(
      "2 of 5 done · about 16 min left",
    );
    expect(progressLabel(day("2026-12-20", ...all))).toBe("All 5 done");
  });
});

describe("streak", () => {
  const days = [day("2026-12-17", ...all), day("2026-12-18", ...all), day("2026-12-19", ...all)];

  it("counts complete days in a row up to yesterday while today is open", () => {
    expect(streak([...days, day("2026-12-20", "vocab")], "2026-12-20")).toBe(3);
  });

  it("counts today once it is complete", () => {
    expect(streak([...days, day("2026-12-20", ...all)], "2026-12-20")).toBe(4);
  });

  it("is broken by a day that was not complete", () => {
    expect(
      streak(
        [day("2026-12-17", ...all), day("2026-12-18", "vocab"), day("2026-12-19", ...all)],
        "2026-12-20",
      ),
    ).toBe(1);
    expect(streak(days, "2026-12-22")).toBe(0);
  });

  it("works across a month end", () => {
    expect(streak([day("2026-11-30", ...all), day("2026-12-01", ...all)], "2026-12-02")).toBe(2);
  });
});

describe("calendar", () => {
  it("gives the week from Monday to Sunday", () => {
    expect(weekOf("2026-12-20")).toEqual([
      "2026-12-14",
      "2026-12-15",
      "2026-12-16",
      "2026-12-17",
      "2026-12-18",
      "2026-12-19",
      "2026-12-20",
    ]);
  });

  it("finds the next benchmark day", () => {
    expect(nextBenchmark("2026-12-20")).toBe("2027-01-01");
    expect(nextBenchmark("2027-01-01")).toBe("2027-01-01");
  });
});
