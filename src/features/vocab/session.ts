import { signal } from "@preact/signals";
import { loadBookIndex, loadExample, loadLexicon } from "../../lib/data";
import { localDate } from "../../lib/ids";
import {
  buildQueue,
  getScheduler,
  grade,
  intervals,
  newCard,
  repeatsToday,
  type GradeValue,
  type Scheduler,
} from "../../lib/srs";
import type { BookId, Example, LexiconEntry } from "../../types/data";
import type { StudyCard } from "../../types/store";
import { LETTER_ORDER, LETTERS, type Letter } from "./letters";

/** New letter cards a day while the letter deck is on: 31 cards in about 4 days. */
export const LETTERS_PER_DAY = 8;

/** What the card shows, from the lexicon or the letter deck. */
export type CardContent =
  { kind: "lemma"; entry: LexiconEntry; rank: number } | { kind: "letter"; letter: Letter };

export type SessionState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; reviewed: number; nextDue: Date | undefined }
  | {
      status: "review";
      card: StudyCard;
      content: CardContent;
      side: "front" | "back";
      /** Cards finished in this session (not coming back today). */
      done: number;
      /** Cards still to show, this one included. */
      left: number;
      /** Next-interval label for each answer; filled when the back is shown. */
      labels: Map<GradeValue, string>;
    };

export const session = signal<SessionState>({ status: "loading" });

/** The example verse for the current lemma card, loaded after the card shows. */
export const example = signal<{ example: Example; reference: string } | undefined>(undefined);

interface Context {
  scheduler: Scheduler;
  entries: LexiconEntry[];
  rank: Map<string, number>;
  books: Map<BookId, string>;
  queue: StudyCard[];
  done: number;
  saving: boolean;
}
let ctx: Context | undefined;

const db = () => import("../../lib/db");

/** Load today's cards: due cards first, then today's new cards (saved now, so they count). */
export async function startSession(): Promise<void> {
  session.value = { status: "loading" };
  try {
    const [{ db: store, getSettings }, scheduler, lexicon, bookIndex] = await Promise.all([
      db(),
      getScheduler(),
      loadLexicon(),
      loadBookIndex(),
    ]);
    const settings = await getSettings();
    const now = new Date();
    const queue = await store.transaction("rw", store.cards, async () => {
      const cards = (await store.cards.toArray()).filter(
        (c) => !(settings.lettersRetired && c.kind === "letter"),
      );
      const { due, newKeys } = buildQueue({
        now,
        cards,
        lemmaOrder: lexicon.entries.map((e) => e[0]),
        letterOrder: settings.lettersRetired ? [] : [...LETTER_ORDER],
        newCardsPerDay: settings.newCardsPerDay,
        newLettersPerDay: LETTERS_PER_DAY,
      });
      const fresh = newKeys.map(({ kind, key }) => newCard(scheduler, kind, key, now));
      await store.cards.bulkAdd(fresh);
      return [...due, ...fresh];
    });
    ctx = {
      scheduler,
      entries: lexicon.entries,
      rank: new Map(lexicon.entries.map((e, i) => [e[0], i])),
      books: new Map(bookIndex.books.map((b) => [b.id, b.name])),
      queue,
      done: 0,
      saving: false,
    };
    await showNext();
  } catch (error) {
    console.error(error);
    session.value = { status: "error", message: "Your cards could not be loaded." };
  }
}

/** Turn the card over and work out the interval on each answer button. */
export function reveal(): void {
  const s = session.value;
  if (s.status !== "review" || s.side === "back" || !ctx) return;
  session.value = { ...s, side: "back", labels: intervals(ctx.scheduler, s.card, new Date()) };
}

/** Grade the card, save it and its review log, and move on. */
export async function answer(value: GradeValue): Promise<void> {
  const s = session.value;
  if (s.status !== "review" || s.side !== "back" || !ctx || ctx.saving) return;
  ctx.saving = true;
  try {
    const now = new Date();
    const { card, log } = grade(ctx.scheduler, s.card, value, now);
    const { db: store } = await db();
    await store.transaction("rw", store.cards, store.reviews, async () => {
      await store.cards.put(card);
      await store.reviews.add({ ...log, target: "card", targetId: card.id });
    });
    ctx.queue.shift();
    if (repeatsToday(card, now)) ctx.queue.push(card);
    else ctx.done++;
    await showNext();
  } catch (error) {
    console.error(error);
    session.value = { status: "error", message: "Your answer could not be saved." };
  } finally {
    ctx.saving = false;
  }
}

async function showNext(): Promise<void> {
  if (!ctx) return;
  example.value = undefined;
  const card = ctx.queue[0];
  if (!card) {
    session.value = { status: "done", reviewed: ctx.done, nextDue: await finish() };
    return;
  }
  const content = contentOf(card, ctx);
  session.value = {
    status: "review",
    card,
    content,
    side: "front",
    done: ctx.done,
    left: ctx.queue.length,
    labels: new Map(),
  };
  if (content.kind === "lemma") void showExample(card.id, content.rank, ctx.books);
}

function contentOf(card: StudyCard, c: Context): CardContent {
  if (card.kind === "letter") {
    const letter = LETTERS.find((l) => l.key === card.key);
    if (letter) return { kind: "letter", letter };
  } else {
    const rank = c.rank.get(card.key);
    const entry = rank === undefined ? undefined : c.entries[rank];
    if (rank !== undefined && entry) return { kind: "lemma", entry, rank };
  }
  throw new Error(`No data for card ${card.id}`);
}

async function showExample(cardId: string, rank: number, books: Map<BookId, string>) {
  try {
    const found = await loadExample(rank);
    const s = session.value;
    if (!found || s.status !== "review" || s.card.id !== cardId) return;
    const [book, chapter, verse] = found;
    example.value = { example: found, reference: `${books.get(book) ?? book} ${chapter}:${verse}` };
  } catch (error) {
    console.error(error); // the card still works without its example
  }
}

/** Mark today's vocab step done and find when the next card is due. */
async function finish(): Promise<Date | undefined> {
  const { db: store } = await db();
  const now = new Date();
  const date = localDate(now);
  await store.transaction("rw", store.routine, async () => {
    const day = (await store.routine.get(date)) ?? { date, done: {}, passagesRead: [] };
    if (!day.done.vocab) await store.routine.put({ ...day, done: { ...day.done, vocab: now } });
  });
  const next = await store.cards
    .where("dueAt")
    .above(now)
    .filter((c) => !c.retired)
    .first();
  return next?.dueAt;
}
