/** One parsed line of a MorphGNT SBLGNT file. */
export interface MorphLine {
  chapter: number;
  verse: number;
  /** Part of speech (2 chars) + parsing code (8 chars). */
  morph: string;
  text: string;
  normalized: string;
  lemma: string;
}

// Columns: book/chapter/verse (BBCCVV), part of speech, parsing code, text, word, normalized word, lemma.
export function parseMorphLine(line: string): MorphLine {
  const cols = line.trim().split(" ");
  if (cols.length !== 7)
    throw new Error(`MorphGNT line has ${cols.length} columns, not 7: "${line}"`);
  const [ref, pos, parsing, text, , normalized, lemma] = cols as [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ];
  if (!/^\d{6}$/.test(ref)) throw new Error(`Bad verse reference "${ref}" in: "${line}"`);
  if (pos.length !== 2 || parsing.length !== 8) throw new Error(`Bad morph code in: "${line}"`);
  return {
    chapter: Number(ref.slice(2, 4)),
    verse: Number(ref.slice(4, 6)),
    morph: pos + parsing,
    text: text.normalize("NFC"),
    normalized: normalized.normalize("NFC"),
    lemma: lemma.normalize("NFC"),
  };
}

export function parseMorphFile(content: string): MorphLine[] {
  return content
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map(parseMorphLine);
}
