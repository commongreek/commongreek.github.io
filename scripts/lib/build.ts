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
import type { LexEntry } from "./lexemes.ts";
import type { MorphLine } from "./morphgnt.ts";
import { SOURCES, type BookSource } from "./sources.ts";

export type Lookup = (lemma: string) => LexEntry | undefined;

/**
 * Find a lemma's meaning: a hand-written override first, then lexemes.yaml.
 * Only exact lemma matches count; there is no guessing by spelling.
 */
export function makeLookup(
  lexemes: Map<string, LexEntry>,
  overrides: Record<string, Partial<LexEntry> & { gloss: string }> = {},
): Lookup {
  return (lemma) => {
    const base = lexemes.get(lemma);
    const override = overrides[lemma];
    if (!override) return base;
    return { headword: override.headword ?? base?.headword ?? lemma, gloss: override.gloss };
  };
}

/** Lemmas that have no meaning. `npm run data` fails if this list is not empty. */
export function missingMeanings(lexicon: Lexicon): string[] {
  return lexicon.entries.filter((e) => e[1].trim() === "").map((e) => e[0]);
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
