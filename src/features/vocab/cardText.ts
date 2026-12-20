import type { LexiconEntry } from "../../types/data";

/** "noun · masculine · endings like λόγος", or "verb · middle forms". */
export function grammarLine(entry: LexiconEntry): string {
  const [, , , , , grammar, model, note] = entry;
  return [grammar, model && `endings like ${model}`, note].filter(Boolean).join(" · ");
}

/** "Used 248 times in the New Testament". */
export function frequencyLine(count: number): string {
  return count === 1
    ? "Used once in the New Testament"
    : `Used ${count.toLocaleString("en")} times in the New Testament`;
}

/** The verse split around the word to highlight. */
export function splitExample(
  text: string,
  word: number,
): [before: string, word: string, after: string] {
  const words = text.split(" ");
  return [
    words.slice(0, word).join(" ") + (word > 0 ? " " : ""),
    words[word] ?? "",
    (word < words.length - 1 ? " " : "") + words.slice(word + 1).join(" "),
  ];
}

const FORM_LABEL = /^(gen|acc|dat|voc)\./;

/**
 * The headword as lines: "λόγος, ου, ὁ" → main ["λόγος", "ου", "ὁ"]. Extra forms after a
 * case label stay together: "πᾶς, πάσα, πᾶν, gen. παντός, πάσης, παντός" → main
 * ["πᾶς", "πάσα", "πᾶν"], extra ["gen. παντός, πάσης, παντός"].
 */
export function headwordLines(headword: string): { main: string[]; extra: string[] } {
  const main: string[] = [];
  const extra: string[] = [];
  for (const part of headword.split(", ")) {
    if (FORM_LABEL.test(part)) extra.push(part);
    else if (extra.length > 0) extra[extra.length - 1] += `, ${part}`;
    else main.push(part);
  }
  return { main, extra };
}
