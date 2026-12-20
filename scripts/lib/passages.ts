import {
  DATA_FORMAT,
  type BookFile,
  type DataSource,
  type PassageEntry,
  type PassageIndex,
} from "../../src/types/data.ts";

/** Passages longer than this are split at verse breaks into equal parts. */
export const MAX_WORDS = 150;
/** Passages shorter than this are joined to the next one (or the one before, at a book's end). */
export const MIN_WORDS = 20;

type Ref = [chapter: number, verse: number];

/**
 * The verses where SBLGNT starts a paragraph: the first verse number in each <p> of its
 * XML. A paragraph that starts in the middle of a verse starts at its next whole verse.
 */
export function paragraphStarts(xml: string): Ref[] {
  const starts: Ref[] = [];
  for (const [, body = ""] of xml.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const m = /<verse-number id="[^"]*?(\d+):(\d+)"/.exec(body);
    if (m) starts.push([Number(m[1]), Number(m[2])]);
  }
  return starts;
}

/** Verse ranges (indexes into book.verses, end exclusive) for the book's passages. */
export function passageRanges(book: BookFile, starts: Ref[]): [number, number][] {
  const startSet = new Set(starts.map(([c, v]) => `${c}:${v}`));
  const words = book.verses.map((v) => v[2].length);
  const sum = (from: number, to: number) => words.slice(from, to).reduce((a, b) => a + b, 0);

  // Paragraphs as SBLGNT has them.
  const paragraphs: [number, number][] = [];
  book.verses.forEach(([c, v], i) => {
    const last = paragraphs[paragraphs.length - 1];
    if (!last || startSet.has(`${c}:${v}`)) paragraphs.push([i, i + 1]);
    else last[1] = i + 1;
  });

  // Split long paragraphs into equal parts at the verse breaks nearest the targets.
  const split: [number, number][] = [];
  for (const [from, to] of paragraphs) {
    const total = sum(from, to);
    const parts = Math.min(to - from, Math.ceil(total / MAX_WORDS));
    let start = from;
    for (let k = 1; k < parts; k++) {
      const target = (total * k) / parts;
      let end = start + 1;
      while (
        end < to - (parts - k) &&
        Math.abs(sum(from, end + 1) - target) < Math.abs(sum(from, end) - target)
      )
        end++;
      split.push([start, end]);
      start = end;
    }
    split.push([start, to]);
  }

  // Join tiny passages to the next one; a tiny last one joins the one before.
  const joined: [number, number][] = [];
  let pending: [number, number] | undefined;
  for (const range of split) {
    const current: [number, number] = pending ? [pending[0], range[1]] : range;
    pending = sum(current[0], current[1]) < MIN_WORDS ? current : undefined;
    if (!pending) joined.push(current);
  }
  if (pending) {
    const last = joined.pop();
    joined.push(last ? [last[0], pending[1]] : pending);
  }
  return joined;
}

/** The passage entries for one book; `rank` gives each lemma's index in lexicon.json. */
export function buildPassages(
  book: BookFile,
  starts: Ref[],
  rank: Map<string, number>,
): PassageEntry[] {
  return passageRanges(book, starts).map(([from, to]) => {
    const verses = book.verses.slice(from, to);
    const first = verses[0];
    const last = verses[verses.length - 1];
    if (!first || !last) throw new Error(`Empty passage in ${book.id}`);
    const counts = new Map<number, number>();
    let words = 0;
    for (const [, , tokens] of verses) {
      for (const token of tokens) {
        const lemma = book.lemmas[token[2]]?.[0] ?? "";
        const r = rank.get(lemma);
        if (r === undefined) throw new Error(`Lemma not in lexicon: ${lemma}`);
        counts.set(r, (counts.get(r) ?? 0) + 1);
        words++;
      }
    }
    // Ranks as differences from the one before: smaller numbers, a smaller file.
    let previous = 0;
    const lemmas = [...counts]
      .sort((a, b) => a[0] - b[0])
      .flatMap(([r, n]) => {
        const delta = r - previous;
        previous = r;
        return [delta, n];
      });
    return [book.id, first[0], first[1], last[0], last[1], words, lemmas];
  });
}

export function passageIndex(passages: PassageEntry[], sources: DataSource[]): PassageIndex {
  return { format: DATA_FORMAT, sources, passages };
}
