import { useEffect, useState } from "preact/hooks";
import { loadBook } from "../../lib/data";
import type { BookFile, PassageEntry, Verse } from "../../types/data";

/** The book of a passage, loaded once (one request a book), or undefined while loading. */
export function useBook(entry: PassageEntry | undefined): BookFile | undefined {
  const [book, setBook] = useState<BookFile | undefined>(undefined);
  const bookId = entry?.[0];
  useEffect(() => {
    if (!bookId) return;
    let live = true;
    loadBook(bookId).then(
      (b) => live && setBook(b),
      (error: unknown) => console.error(error),
    );
    return () => {
      live = false;
    };
  }, [bookId]);
  return book?.id === bookId ? book : undefined;
}

/** The verses of a passage, in order. */
export function versesOf(book: BookFile, entry: PassageEntry): Verse[] {
  const [, c1, v1, c2, v2] = entry;
  const key = (c: number, v: number) => c * 1000 + v;
  return book.verses.filter(([c, v]) => key(c, v) >= key(c1, v1) && key(c, v) <= key(c2, v2));
}

/** The first words of a passage, for a preview line. */
export function firstWords(book: BookFile, entry: PassageEntry, count = 10): string {
  const words = versesOf(book, entry).flatMap((v) => v[2].map((t) => t[0]));
  return words.slice(0, count).join(" ") + (words.length > count ? " …" : "");
}
