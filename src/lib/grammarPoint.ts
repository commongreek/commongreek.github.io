import type { BookFile, PassageEntry, Token } from "../types/data";

export interface FormAt {
  token: Token;
  chapter: number;
  verse: number;
  /** The token's position in the verse, to highlight it. */
  index: number;
}

export interface GrammarPoint {
  form: FormAt;
  /** The same parsing (same morph code) elsewhere in the book, any word. */
  examples: FormAt[];
}

const key = (c: number, v: number) => c * 1000 + v;

/** A small stable number from a string, so each day picks the same form all day. */
function hash(text: string): number {
  let h = 0;
  for (const ch of text) h = (h * 31 + (ch.codePointAt(0) ?? 0)) >>> 0;
  return h;
}

/**
 * Today's grammar point: one verb form from the passage (a different one each day), and
 * up to `count` more verses in the book with a word of the same form.
 */
export function grammarPoint(
  book: BookFile,
  passage: PassageEntry,
  date: string,
  count = 2,
): GrammarPoint | undefined {
  const [, c1, v1, c2, v2] = passage;
  const inPassage = (c: number, v: number) => key(c, v) >= key(c1, v1) && key(c, v) <= key(c2, v2);

  // One candidate per parsing, in text order, so a common form does not crowd out others.
  const seen = new Set<string>();
  const verbs: FormAt[] = [];
  for (const [chapter, verse, tokens] of book.verses) {
    if (!inPassage(chapter, verse)) continue;
    tokens.forEach((token, index) => {
      if (token[3].startsWith("V-") && !seen.has(token[3])) {
        seen.add(token[3]);
        verbs.push({ token, chapter, verse, index });
      }
    });
  }
  const form = verbs[hash(date) % Math.max(1, verbs.length)];
  if (!form) return undefined;

  // Examples: the nearest verses after the form (then from the start of the book).
  const examples: FormAt[] = [];
  const start = book.verses.findIndex(([c, v]) => c === form.chapter && v === form.verse);
  for (let k = 1; k < book.verses.length && examples.length < count; k++) {
    const [chapter, verse, tokens] = book.verses[(start + k) % book.verses.length] ?? [0, 0, []];
    const index = tokens.findIndex((t) => t[3] === form.token[3]);
    const token = tokens[index];
    if (token) examples.push({ token, chapter, verse, index });
  }
  return { form, examples };
}
