import {
  DATA_FORMAT,
  type BookFile,
  type BookInfo,
  type BookLemma,
  type Lexicon,
  type LexiconEntry,
  type Token,
  type Verse,
} from "../../src/types/data.ts";
import type { DodsonEntry } from "./dodson.ts";
import type { MorphLine } from "./morphgnt.ts";
import { SOURCES, type BookSource } from "./sources.ts";

export type Lookup = (lemma: string) => DodsonEntry | undefined;

/** Lowercase, with accents and breathings removed. */
export function fold(word: string): string {
  return word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

/**
 * Spellings to try for a MorphGNT lemma. A letter in brackets is optional,
 * so "οὕτω(ς)" gives "οὕτω(ς)", "οὕτως" and "οὕτω".
 */
export function spellings(lemma: string): string[] {
  if (!/\(.+\)/.test(lemma)) return [lemma];
  return [lemma, lemma.replace(/\((.+?)\)/g, "$1"), lemma.replace(/\(.+?\)/g, "")];
}

/**
 * Find a lemma's Dodson entry. For each spelling (see `spellings`), and then for a
 * known different spelling in `aliases`, try an exact match, then a match that
 * ignores accents and case (only when exactly one Dodson lemma has that form).
 */
export function makeLookup(
  dodson: Map<string, DodsonEntry>,
  aliases: Record<string, string> = {},
): Lookup {
  const folded = new Map<string, DodsonEntry | null>();
  for (const [lemma, entry] of dodson) {
    const key = fold(lemma);
    folded.set(key, folded.has(key) ? null : entry);
  }
  const find = (word: string) => dodson.get(word) ?? folded.get(fold(word)) ?? undefined;
  return (lemma) => {
    for (const word of spellings(lemma)) {
      const entry = find(word);
      if (entry) return entry;
    }
    const alias = aliases[lemma];
    return alias === undefined ? undefined : find(alias);
  };
}

export function buildBook(source: BookSource, lines: MorphLine[], lookup: Lookup): BookFile {
  const lemmas: BookLemma[] = [];
  const lemmaIndex = new Map<string, number>();
  const verses: Verse[] = [];
  let current: Verse | undefined;

  for (const line of lines) {
    let index = lemmaIndex.get(line.lemma);
    if (index === undefined) {
      index = lemmas.length;
      lemmaIndex.set(line.lemma, index);
      lemmas.push([line.lemma, lookup(line.lemma)?.gloss ?? ""]);
    }
    if (!current || current[0] !== line.chapter || current[1] !== line.verse) {
      current = [line.chapter, line.verse, []];
      verses.push(current);
    }
    const token: Token = [line.text, line.normalized, index, line.morph];
    current[2].push(token);
  }

  return { format: DATA_FORMAT, id: source.id, name: source.name, lemmas, verses };
}

export function bookInfo(book: BookFile): BookInfo {
  return {
    id: book.id,
    name: book.name,
    chapters: new Set(book.verses.map((v) => v[0])).size,
    verses: book.verses.length,
    tokens: book.verses.reduce((n, v) => n + v[2].length, 0),
  };
}

export function buildLexicon(books: MorphLine[][], lookup: Lookup): Lexicon {
  const counts = new Map<string, number>();
  let tokens = 0;
  for (const lines of books) {
    for (const line of lines) {
      counts.set(line.lemma, (counts.get(line.lemma) ?? 0) + 1);
      tokens++;
    }
  }
  const entries: LexiconEntry[] = [...counts].map(([lemma, count]) => {
    const entry = lookup(lemma);
    return [lemma, entry?.gloss ?? "", entry?.headword ?? "", count];
  });
  entries.sort((a, b) => b[3] - a[3] || a[0].localeCompare(b[0], "el"));
  return { format: DATA_FORMAT, sources: SOURCES, tokens, entries };
}
