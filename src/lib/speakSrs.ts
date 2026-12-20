import { DefaultScheduler, Rating } from "ts-fsrs";
import type { FsrsCard, FsrsReviewLog, Passage, PassageRef } from "../types/store";
import { passageId } from "./ids";
import { addDays, startOfDay } from "./speakQueue";
import type { Scheduler } from "./srs";

/**
 * Spoken passages use their own scheduler. Word memory (the vocab deck) aims at 90%
 * recall and grows quickly (5, 26, 92 days); speaking a passage smoothly fades faster,
 * so this one aims at 95% and stops at 60 days. "Okay" each time gives about
 * 1, 4, 11, 25, 54, 60 days (docs/plan.md: "roughly 1, 3, 7, 21, 60 days").
 */
export const SPEAK_RETENTION = 0.95;
export const SPEAK_MAX_DAYS = 60;

/**
 * The three ratings after a take. "Stumbled" is FSRS "Hard" for the memory model, but the
 * passage always comes back tomorrow. ("Again" would reset it, and then it took a week of
 * daily takes to space out again.)
 */
export const TAKE_RATINGS = [
  { grade: Rating.Hard, label: "Stumbled" },
  { grade: Rating.Good, label: "Okay" },
  { grade: Rating.Easy, label: "Smooth" },
] as const;
export type TakeGrade = (typeof TAKE_RATINGS)[number]["grade"];

let shared: Promise<Scheduler> | undefined;

export function getSpeakScheduler(): Promise<Scheduler> {
  shared ??= createSpeakScheduler({ fuzz: true });
  return shared;
}

export function createSpeakScheduler({ fuzz }: { fuzz: boolean }): Promise<Scheduler> {
  return DefaultScheduler({
    version: "FSRS-7",
    enableFuzz: fuzz,
    desiredRetention: SPEAK_RETENTION,
    maximumInterval: SPEAK_MAX_DAYS,
  });
}

/**
 * A passage is due on a day, not at a time: the due date moves to the start of its day,
 * and is never earlier than tomorrow (one take a day is enough).
 */
function dueDay(dueAt: Date, now: Date): Date {
  const tomorrow = addDays(startOfDay(now), 1);
  const day = startOfDay(dueAt);
  return day < tomorrow ? tomorrow : day;
}

/** Rate a take. `passage` is undefined the first time the passage is spoken. */
export function rateTake(
  scheduler: Scheduler,
  passage: Passage | undefined,
  ref: PassageRef,
  grade: TakeGrade,
  now: Date,
): { passage: Passage; log: FsrsReviewLog } {
  const state: FsrsCard = passage ?? scheduler.newCard({ now });
  const result = scheduler.review({ card: state, grade, now });
  const due = grade === Rating.Hard ? now : result.card.dueAt;
  return {
    passage: {
      ...result.card,
      dueAt: dueDay(due, now),
      id: passageId(ref),
      ref,
      added: passage?.added ?? now,
    },
    log: result.revlog,
  };
}

/** When each rating would bring the passage back. */
export function nextDates(
  scheduler: Scheduler,
  passage: Passage | undefined,
  ref: PassageRef,
  now: Date,
): Map<TakeGrade, Date> {
  return new Map(
    TAKE_RATINGS.map(({ grade }) => [
      grade,
      rateTake(scheduler, passage, ref, grade, now).passage.dueAt,
    ]),
  );
}

/** "tomorrow", "in 4 days", "in 3 weeks", "in 2 months" */
export function dueLabel(due: Date, now: Date): string {
  const days = Math.round((startOfDay(due).getTime() - startOfDay(now).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "tomorrow";
  if (days < 14) return `in ${days} days`;
  if (days < 45) return `in ${Math.round(days / 7)} weeks`;
  return `in ${Math.round(days / 30.44)} months`;
}
