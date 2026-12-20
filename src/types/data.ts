// Data files made by `npm run data` (scripts/data.ts) and read by the app.
// Change DATA_FORMAT when the shape of these types changes.

export const DATA_FORMAT = 1;

/** OSIS book ids, in New Testament order. */
export type BookId =
  | "Matt"
  | "Mark"
  | "Luke"
  | "John"
  | "Acts"
  | "Rom"
  | "1Cor"
  | "2Cor"
  | "Gal"
  | "Eph"
  | "Phil"
  | "Col"
  | "1Thess"
  | "2Thess"
  | "1Tim"
  | "2Tim"
  | "Titus"
  | "Phlm"
  | "Heb"
  | "Jas"
  | "1Pet"
  | "2Pet"
  | "1John"
  | "2John"
  | "3John"
  | "Jude"
  | "Rev";

/**
 * One word of the text.
 * - text: the word as printed, with punctuation ("λόγος,")
 * - normalized: MorphGNT's normalized form, used to compare forms
 * - lemma: index into the book's `lemmas` table
 * - morph: part of speech (2 chars) + parsing code (8 chars), e.g. "V-3IAI-S--"
 */
export type Token = [text: string, normalized: string, lemma: number, morph: string];

/** A verse and its words. */
export type Verse = [chapter: number, verse: number, tokens: Token[]];

/** A lemma used in a book, with its short meaning from the Dodson lexicon ("" if none). */
export type BookLemma = [lemma: string, gloss: string];

/** public/data/books/<id>.json: one whole book, enough to show it with no other request. */
export interface BookFile {
  format: typeof DATA_FORMAT;
  id: BookId;
  name: string;
  lemmas: BookLemma[];
  verses: Verse[];
}

/** One row of public/data/books.json. */
export interface BookInfo {
  id: BookId;
  name: string;
  chapters: number;
  verses: number;
  tokens: number;
}

/** Where the data comes from, and its license. Show this on the About page. */
export interface DataSource {
  name: string;
  credit: string;
  license: string;
  licenseUrl: string;
  url: string;
}

/** public/data/books.json: the list of books. */
export interface BookIndex {
  format: typeof DATA_FORMAT;
  sources: DataSource[];
  books: BookInfo[];
}

/**
 * One lemma in public/data/lexicon.json.
 * - headword: dictionary form with article or endings ("λόγος, ὁ"); "" if not in Dodson
 * - count: occurrences in the whole New Testament
 */
export type LexiconEntry = [lemma: string, gloss: string, headword: string, count: number];

/** public/data/lexicon.json: every lemma, most frequent first (index + 1 = frequency rank). */
export interface Lexicon {
  format: typeof DATA_FORMAT;
  sources: DataSource[];
  tokens: number;
  entries: LexiconEntry[];
}
