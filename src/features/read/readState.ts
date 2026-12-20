import { computed, signal } from "@preact/signals";
import { loadBookIndex, loadLexicon, loadPassages } from "../../lib/data";
import { cardId, localDate } from "../../lib/ids";
import { coverage, idOf, readingOrder, type Coverage } from "../../lib/passages";
import type { BookId, Lexicon, PassageEntry } from "../../types/data";
import type { RoutineDay, StudyCard } from "../../types/store";

/** ts-fsrs State.Review: the card was answered correctly last time. */
const REVIEW_STATE = 2;

/** Names of people and places count as known: you can sound them out. */
const isName = (lemma: string) => /^\p{Lu}/u.test(lemma);

export interface ReadData {
  lexicon: Lexicon;
  rank: Map<string, number>;
  passages: PassageEntry[];
  byId: Map<string, PassageEntry>;
  bookNames: Map<BookId, string>;
  order: BookId[];
}

export const data = signal<ReadData | undefined>(undefined);
export const loadError = signal(false);
/** Lemma cards by lemma. */
export const cards = signal<Map<string, StudyCard>>(new Map());
export const days = signal<RoutineDay[]>([]);

const db = () => import("../../lib/db");

export async function loadReadData(): Promise<void> {
  loadError.value = false;
  try {
    const [lexicon, passageIndex, bookIndex] = await Promise.all([
      loadLexicon(),
      loadPassages(),
      loadBookIndex(),
    ]);
    await refreshUserData();
    const passages = passageIndex.passages;
    data.value = {
      lexicon,
      rank: new Map(lexicon.entries.map((e, i) => [e[0], i])),
      passages,
      byId: new Map(passages.map((p) => [idOf(p), p])),
      bookNames: new Map(bookIndex.books.map((b) => [b.id, b.name])),
      order: readingOrder(bookIndex.books.map((b) => b.id)),
    };
  } catch (error) {
    console.error(error);
    loadError.value = true;
  }
}

/** Read the cards and the reading log again (after adding a word or finishing a passage). */
export async function refreshUserData(): Promise<void> {
  const { db: store } = await db();
  const [lemmaCards, routine] = await Promise.all([
    store.cards.where("kind").equals("lemma").toArray(),
    store.routine.toArray(),
  ]);
  cards.value = new Map(lemmaCards.map((c) => [c.key, c]));
  days.value = routine;
}

export type WordStatus = "known" | "learning" | "new";

export function statusOf(lemma: string): WordStatus {
  const card = cards.value.get(lemma);
  if (isName(lemma) || card?.state === REVIEW_STATE) return "known";
  return card ? "learning" : "new";
}

/** Known lemma ranks, for coverage. Recomputed when the cards change. */
export const knownRanks = computed(() => {
  const d = data.value;
  const known = new Set<number>();
  if (!d) return known;
  d.lexicon.entries.forEach(([lemma], i) => {
    if (isName(lemma)) known.add(i);
  });
  for (const card of cards.value.values()) {
    const r = d.rank.get(card.key);
    if (r !== undefined && card.state === REVIEW_STATE) known.add(r);
  }
  return known;
});

export function coverageOf(entry: PassageEntry): Coverage {
  const known = knownRanks.value;
  return coverage(entry, (r) => known.has(r));
}

/** Passage ids read on any day. */
export const readIds = computed(() => new Set(days.value.flatMap((d) => d.passagesRead)));

/**
 * Log a finished passage for today. Reading a passage for the first time (not a re-read)
 * also marks today's Read step done.
 */
export async function markRead(id: string): Promise<void> {
  const { db: store } = await db();
  const now = new Date();
  const date = localDate(now);
  await store.transaction("rw", store.routine, async () => {
    const all = await store.routine.toArray();
    const before = all.some((d) => d.date !== date && d.passagesRead.includes(id));
    const day = all.find((d) => d.date === date) ?? { date, done: {}, passagesRead: [] };
    const passagesRead =
      day.passagesRead.at(-1) === id ? day.passagesRead : [...day.passagesRead, id];
    const done = before || day.done.read ? day.done : { ...day.done, read: now };
    await store.routine.put({ ...day, passagesRead, done });
  });
  await refreshUserData();
}

/** Add a lemma to the Vocabulary deck now. It counts toward today's new words. */
export async function addToDeck(lemma: string): Promise<void> {
  const [{ db: store }, srs] = await Promise.all([db(), import("../../lib/srs")]);
  const scheduler = await srs.getScheduler();
  const id = cardId("lemma", lemma);
  await store.transaction("rw", store.cards, async () => {
    if (!(await store.cards.get(id)))
      await store.cards.add(srs.newCard(scheduler, "lemma", lemma, new Date()));
  });
  await refreshUserData();
}
