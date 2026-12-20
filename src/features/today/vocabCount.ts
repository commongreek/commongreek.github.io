import { localDate } from "../../lib/ids";
import { LETTERS, LETTERS_PER_DAY } from "../vocab/letters";

/** "12 due · 7 new": what a Vocab review session would hold now. */
export async function vocabSummary(): Promise<string> {
  const { db, getSettings } = await import("../../lib/db");
  const [settings, cards] = await Promise.all([getSettings(), db.cards.toArray()]);
  const now = new Date();
  const today = localDate(now);
  const active = cards.filter(
    (c) => !c.retired && !(settings.lettersRetired && c.kind === "letter"),
  );
  const due = active.filter((c) => c.dueAt.getTime() <= now.getTime()).length;
  const addedToday = (kind: string) =>
    cards.filter((c) => c.kind === kind && localDate(c.added) === today).length;
  const lettersLeft = LETTERS.length - cards.filter((c) => c.kind === "letter").length;
  const newLetters = settings.lettersRetired
    ? 0
    : Math.min(lettersLeft, Math.max(0, LETTERS_PER_DAY - addedToday("letter")));
  const newWords = Math.max(0, settings.newCardsPerDay - addedToday("lemma"));
  return `${due} due · ${newLetters + newWords} new`;
}
