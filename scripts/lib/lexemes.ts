/** Meaning and dictionary form of one lemma. */
export interface LexEntry {
  /** Dictionary form with article or endings, e.g. "λόγος, ὁ". */
  headword: string;
  /** Short English meaning. */
  gloss: string;
}

/** Read one YAML scalar or flow list as used in lexemes.yaml. Lists become "a; b". */
export function parseValue(raw: string): string {
  const value = raw.trim();
  if (value.startsWith("[") && value.endsWith("]")) {
    const items = [...value.slice(1, -1).matchAll(/'((?:[^']|'')*)'|"((?:[^"\\]|\\.)*)"/g)];
    return items
      .map((m) => (m[1] !== undefined ? m[1].replace(/''/g, "'") : JSON.parse(`"${m[2]}"`)))
      .join("; ");
  }
  if (value.startsWith('"')) return JSON.parse(value) as string;
  if (value.startsWith("'")) return value.slice(1, -1).replace(/''/g, "'");
  return value;
}

const POS_NAMES: Record<string, string> = {
  A: "adjective",
  C: "conjunction",
  D: "adverb",
  I: "interjection",
  N: "noun",
  P: "preposition",
  R: "pronoun",
  V: "verb",
  X: "particle",
};

/**
 * Parse MorphGNT's lexemes.yaml: a top-level key per lemma, with one-line fields
 * indented below it. Uses `gloss`, and `full-citation-form`, then `dodson-entry`,
 * then the lemma itself as the headword.
 *
 * A lemma spelled like another one with a different part of speech has a key such as
 * "μήν/N" and "μήν/X". The text uses the bare lemma, so these are merged into one
 * entry: "a month (noun); certainly (particle)".
 */
export function parseLexemes(yaml: string): Map<string, LexEntry> {
  const map = new Map<string, LexEntry>();
  const split = new Map<string, { pos: string; entry: LexEntry }[]>();
  let key: string | undefined;
  let fields: Record<string, string> = {};

  const flush = () => {
    if (key === undefined) return;
    const [lemma = key, pos] = key.split("/");
    const entry: LexEntry = {
      headword: parseValue(
        fields["full-citation-form"] ?? fields["dodson-entry"] ?? lemma,
      ).normalize("NFC"),
      gloss: parseValue(fields["gloss"] ?? ""),
    };
    if (pos === undefined) map.set(lemma, entry);
    else split.set(lemma, [...(split.get(lemma) ?? []), { pos, entry }]);
  };

  for (const line of yaml.split("\n")) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) continue;
    if (!line.startsWith(" ")) {
      flush();
      if (!line.endsWith(":"))
        throw new Error(`Unexpected top-level line in lexemes.yaml: "${line}"`);
      key = line.slice(0, -1).normalize("NFC");
      fields = {};
    } else {
      const at = line.indexOf(": ");
      if (at > 0) fields[line.slice(0, at).trim()] = line.slice(at + 2);
    }
  }
  flush();

  for (const [lemma, parts] of split) {
    if (map.has(lemma)) continue;
    map.set(lemma, {
      headword: parts[0]?.entry.headword ?? lemma,
      gloss: parts.map((p) => `${p.entry.gloss} (${POS_NAMES[p.pos] ?? p.pos})`).join("; "),
    });
  }
  return map;
}
