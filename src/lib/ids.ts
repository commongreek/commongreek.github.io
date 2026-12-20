import type { BookId } from "../types/data";
import type { CardKind, PassageRef } from "../types/store";

export function cardId(kind: CardKind, key: string): string {
  return `${kind}:${key.normalize("NFC")}`;
}

/** "John.1.1-1.5" for John 1:1–5. */
export function passageId({ book, start, end }: PassageRef): string {
  return `${book}.${start[0]}.${start[1]}-${end[0]}.${end[1]}`;
}

export function parsePassageId(id: string): PassageRef {
  const m = /^([1-3]?[A-Za-z]+)\.(\d+)\.(\d+)-(\d+)\.(\d+)$/.exec(id);
  if (!m) throw new Error(`Not a passage id: "${id}"`);
  const [, book, c1, v1, c2, v2] = m;
  return {
    book: book as BookId,
    start: [Number(c1), Number(v1)],
    end: [Number(c2), Number(v2)],
  };
}

/** The local calendar date as "YYYY-MM-DD" (not UTC, so a late-evening session counts for today). */
export function localDate(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
