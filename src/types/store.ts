// What the app stores in IndexedDB (src/lib/db.ts). One user, one browser.
// Card and passage scheduling state uses the ts-fsrs (FSRS-7) types as they are, so
// the scheduler can read and write rows with no conversion. Note: ts-fsrs keeps its own
// `cardId` field inside the state; our primary key is `id`.

import type { DefaultSchedulerCard, DefaultSchedulerRevlog } from "ts-fsrs";

/** FSRS-7 scheduling state: dueAt, lastReviewAt, stability, stabilityFast, difficulty… */
export type FsrsCard = DefaultSchedulerCard<"FSRS-7">;
/** FSRS-7 review log: the state before the review, plus rating and reviewTime. */
export type FsrsReviewLog = DefaultSchedulerRevlog<"FSRS-7">;
import type { BookId } from "./data";

export type CardKind = "lemma" | "letter";

/** A flashcard: a lemma from the New Testament, or a letter of the alphabet. */
export interface StudyCard extends FsrsCard {
  /** "lemma:λόγος" or "letter:α"; see cardId(). */
  id: string;
  kind: CardKind;
  /** The lemma or the letter. */
  key: string;
  added: Date;
  /** Retired cards (the letter deck after the first weeks) are not reviewed again. */
  retired?: boolean;
}

/** A passage of the text, from one verse to another in the same book. */
export interface PassageRef {
  book: BookId;
  start: [chapter: number, verse: number];
  end: [chapter: number, verse: number];
}

/** A passage done in Speak along, scheduled for spoken review. */
export interface Passage extends FsrsCard {
  /** "John.1.1-1.5"; see passageId(). */
  id: string;
  ref: PassageRef;
  added: Date;
}

/** One review of a card or a passage, as ts-fsrs logs it. */
export interface ReviewEntry extends FsrsReviewLog {
  id?: number;
  target: "card" | "passage";
  /** StudyCard.id or Passage.id. */
  targetId: string;
  /** For a passage: the recording that was rated. */
  recordingId?: number;
}

/** One recorded take of a passage. */
export interface Recording {
  id?: number;
  passageId: string;
  kind: "take" | "benchmark";
  created: Date;
  /** "audio/webm;codecs=opus" (Brave) or "audio/mp4" (Safari). */
  mimeType: string;
  durationMs: number;
  /** The audio bytes. Not a Blob: older Safari versions fail to store Blobs in IndexedDB. */
  data: ArrayBuffer;
}

export type RoutineStep = "vocab" | "speak" | "read" | "retell" | "grammar";

/** The daily routine for one day. */
export interface RoutineDay {
  /** Local date, "YYYY-MM-DD"; see localDate(). */
  date: string;
  /** When each step was finished. */
  done: Partial<Record<RoutineStep, Date>>;
  /** Passage ids read that day, in order. */
  passagesRead: string[];
}

/** App settings: a single row. */
export interface Settings {
  id: "settings";
  /** New vocab cards a day (5–10). */
  newCardsPerDay: number;
  /** True once the learner retires the letter deck: its cards are not shown again. */
  lettersRetired: boolean;
  /** When the app first ran in this browser. */
  firstRun: Date;
}
