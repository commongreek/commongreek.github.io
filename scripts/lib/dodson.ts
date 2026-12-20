export interface DodsonEntry {
  /** Dictionary form with article or endings, e.g. "λόγος, ὁ". */
  headword: string;
  /** Short English meaning. */
  gloss: string;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function clean(text: string): string {
  return text
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, e: string) => ENTITIES[e] ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .normalize("NFC");
}

/** Parse dodson.xml into a map from lemma to its entry. The first entry for a lemma wins. */
export function parseDodson(xml: string): Map<string, DodsonEntry> {
  const map = new Map<string, DodsonEntry>();
  for (const m of xml.matchAll(/<entry n="([^"|]+)\|[^"]*">([\s\S]*?)<\/entry>/g)) {
    const lemma = clean(m[1] ?? "");
    const body = m[2] ?? "";
    const headword = clean(/<orth>([\s\S]*?)<\/orth>/.exec(body)?.[1] ?? lemma);
    const gloss = clean(/<def role="brief">([\s\S]*?)<\/def>/.exec(body)?.[1] ?? "");
    if (lemma && !map.has(lemma)) map.set(lemma, { headword, gloss });
  }
  return map;
}
