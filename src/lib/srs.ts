import { DefaultScheduler, Rating } from "ts-fsrs";
import type { CardKind, FsrsCard, FsrsReviewLog, StudyCard } from "../types/store";
import { cardId, localDate } from "./ids";

export type Scheduler = Awaited<ReturnType<typeof DefaultScheduler<"FSRS-7">>>;

/** The four answer buttons, in order. */
export const GRADES = [
  { grade: Rating.Again, label: "Again" },
  { grade: Rating.Hard, label: "Hard" },
  { grade: Rating.Good, label: "Good" },
  { grade: Rating.Easy, label: "Easy" },
] as const;
export type GradeValue = (typeof GRADES)[number]["grade"];

let shared: Promise<Scheduler> | undefined;

/** The app's scheduler: FSRS-7 with default settings and fuzz, so reviews spread out. */
export function getScheduler(): Promise<Scheduler> {
  shared ??= createScheduler({ fuzz: true });
  return shared;
}

export function createScheduler({ fuzz }: { fuzz: boolean }): Promise<Scheduler> {
  return DefaultScheduler({ version: "FSRS-7", enableFuzz: fuzz });
}

/** A new card for a lemma or a letter, due now. */
export function newCard(scheduler: Scheduler, kind: CardKind, key: string, now: Date): StudyCard {
  return { ...scheduler.newCard({ now }), id: cardId(kind, key), kind, key, added: now };
}

/** Grade a card. Returns the updated card and the review log to save. */
export function grade(
  scheduler: Scheduler,
  card: StudyCard,
  value: GradeValue,
  now: Date,
): { card: StudyCard; log: FsrsReviewLog } {
  const { id, kind, key, added, retired } = card;
  const result = scheduler.review({ card: card as FsrsCard, grade: value, now });
  const next: StudyCard = { ...result.card, id, kind, key, added };
  if (retired !== undefined) next.retired = retired;
  return { card: next, log: result.revlog };
}

/** When each answer would bring the card back, as short labels ("1 min", "5 days"). */
export function intervals(
  scheduler: Scheduler,
  card: StudyCard,
  now: Date,
): Map<GradeValue, string> {
  const labels = new Map<GradeValue, string>();
  for (const item of scheduler.preview({ card: card as FsrsCard, now })) {
    labels.set(item.grade as GradeValue, formatInterval(now, item.card.dueAt));
  }
  return labels;
}

/** Cards that come back within this time (after "Again", say) are shown again in the same session. */
export const REPEAT_WITHIN_MS = 60 * 60_000;

/** True if the card is due again soon enough to repeat it before the session ends. */
export function repeatsToday(card: StudyCard, now: Date): boolean {
  return card.dueAt.getTime() - now.getTime() < REPEAT_WITHIN_MS;
}

/** A short, plain label for the time from `from` to `to`. */
export function formatInterval(from: Date, to: Date): string {
  const minutes = Math.max(0, (to.getTime() - from.getTime()) / 60_000);
  if (minutes < 1) return "now";
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const hours = minutes / 60;
  if (hours < 23.5) return `${Math.round(hours)} h`;
  const days = hours / 24;
  if (days < 1.5) return "1 day";
  if (days < 31) return `${Math.round(days)} days`;
  const months = days / 30.44;
  if (months < 1.5) return "1 month";
  if (months < 12) return `${Math.round(months)} months`;
  const years = days / 365.25;
  return years < 1.5 ? "1 year" : `${Number(years.toFixed(1))} years`;
}

export interface QueueInput {
  now: Date;
  /** All saved cards. */
  cards: StudyCard[];
  /** Lemmas in study order (NT frequency order). */
  lemmaOrder: string[];
  /** Letters in study order, or [] when the letter deck is retired. */
  letterOrder: string[];
  newCardsPerDay: number;
  newLettersPerDay: number;
}

export interface Queue {
  /** Saved cards due now, earliest first. */
  due: StudyCard[];
  /** Keys of cards to add today, letters first, in study order. */
  newKeys: { kind: CardKind; key: string }[];
}

/**
 * Today's reviews: cards due now (not retired), then new cards. New cards count against
 * the daily limit with the cards already added today, so reopening the app adds no more.
 */
export function buildQueue(input: QueueInput): Queue {
  const { now, cards } = input;
  const today = localDate(now);
  const due = cards
    .filter((c) => !c.retired && c.dueAt.getTime() <= now.getTime())
    .sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());

  const known = new Set(cards.map((c) => c.id));
  const addedToday = (kind: CardKind) =>
    cards.filter((c) => c.kind === kind && localDate(c.added) === today).length;
  const pick = (kind: CardKind, order: string[], limit: number) =>
    order
      .filter((key) => !known.has(cardId(kind, key)))
      .slice(0, Math.max(0, limit - addedToday(kind)))
      .map((key) => ({ kind, key }));

  return {
    due,
    newKeys: [
      ...pick("letter", input.letterOrder, input.newLettersPerDay),
      ...pick("lemma", input.lemmaOrder, input.newCardsPerDay),
    ],
  };
}
