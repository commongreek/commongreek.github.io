import {
  DATA_FORMAT,
  type BookFile,
  type BookInfo,
  type BookLemma,
  type Example,
  EXAMPLES_PER_FILE,
  type Examples,
  type Lexicon,
  type LexiconEntry,
  type Token,
  type Verse,
} from "../../src/types/data.ts";
import { grammarOf } from "./grammar.ts";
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
  const posCounts = new Map<string, Map<string, number>>();
  let tokens = 0;
  for (const lines of books) {
    for (const line of lines) {
      counts.set(line.lemma, (counts.get(line.lemma) ?? 0) + 1);
      const pos = line.morph.slice(0, 2);
      const byPos = posCounts.get(line.lemma) ?? new Map<string, number>();
      byPos.set(pos, (byPos.get(pos) ?? 0) + 1);
      posCounts.set(line.lemma, byPos);
      tokens++;
    }
  }
  const entries: LexiconEntry[] = [...counts].map(([lemma, count]) => {
    const entry = lookup(lemma);
    const headword = entry?.headword ?? lemma;
    const pos = [...(posCounts.get(lemma) ?? [])].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "";
    const grammar = grammarOf(lemma, pos, headword);
    return [
      lemma,
      entry?.gloss ?? "",
      headword,
      count,
      pos,
      grammar.label,
      grammar.model,
      grammar.note,
    ];
  });
  entries.sort((a, b) => b[3] - a[3] || a[0].localeCompare(b[0], "el"));
  return { format: DATA_FORMAT, sources: SOURCES, tokens, entries };
}

/** Books whose verses are preferred as examples: the first-year reading in docs/plan.md. */
const EXAMPLE_BOOKS = new Set(["John", "1John", "Mark"]);

/**
 * One example verse for each lemma: the shortest verse of 5 to 25 words that contains it,
 * from John, 1 John or Mark when there is one there. Ties go to the earlier verse.
 * `english` gives the verse in English ("" if none); verses with English are preferred.
 */
export function buildExamples(
  books: BookFile[],
  lexicon: Lexicon,
  english: (book: BookFile, chapter: number, verse: number) => string = () => "",
): Example[] {
  type Candidate = { example: Example; score: number[] };
  const best = new Map<string, Candidate>();
  for (const book of books) {
    for (const [chapter, verse, tokens] of book.verses) {
      const words = tokens.map((t) => t[0]);
      const translation = english(book, chapter, verse);
      const score = [
        translation ? 0 : 1,
        EXAMPLE_BOOKS.has(book.id) ? 0 : 1,
        words.length >= 5 && words.length <= 25 ? 0 : 1,
        words.length,
      ];
      const seen = new Set<string>();
      tokens.forEach((token, index) => {
        const lemma = book.lemmas[token[2]]?.[0];
        if (lemma === undefined || seen.has(lemma)) return;
        seen.add(lemma);
        const current = best.get(lemma);
        if (current && !isBetter(score, current.score)) return;
        best.set(lemma, {
          example: [book.id, chapter, verse, words.join(" "), index, translation],
          score,
        });
      });
    }
  }
  return lexicon.entries.map(([lemma]) => {
    const found = best.get(lemma);
    if (!found) throw new Error(`No example verse for ${lemma}`);
    return found.example;
  });
}

/** Split the examples into files of EXAMPLES_PER_FILE, in lexicon (frequency) order. */
export function splitExamples(examples: Example[]): Examples[] {
  const files: Examples[] = [];
  for (let start = 0; start < examples.length; start += EXAMPLES_PER_FILE) {
    files.push({
      format: DATA_FORMAT,
      start,
      examples: examples.slice(start, start + EXAMPLES_PER_FILE),
    });
  }
  return files;
}

function isBetter(a: number[], b: number[]): boolean {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return (a[i] ?? 0) < (b[i] ?? 0);
  }
  return false;
}
