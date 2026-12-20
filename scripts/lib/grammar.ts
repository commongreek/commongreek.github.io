// Plain grammar labels for vocab cards. Instead of "2nd declension", a noun is described
// by a model word the student already knows: "endings like λόγος". The model words are
// among the most frequent in the New Testament, so they come early in the deck.

export interface Grammar {
  /** e.g. "noun · masculine", "verb", "pronoun (this, that)". */
  label: string;
  /** A model word with the same endings, e.g. "λόγος"; "" if none. */
  model: string;
  /** Extra note, e.g. "irregular forms" or "does not change form"; "" if none. */
  note: string;
}

const POS_LABELS: Record<string, string> = {
  "N-": "noun",
  "V-": "verb",
  "A-": "adjective",
  "D-": "adverb",
  "C-": "conjunction",
  "P-": "preposition",
  "X-": "particle",
  "I-": "interjection",
  RA: "article (the)",
  RD: "pronoun (this, that)",
  RI: "pronoun (who? what? / someone)",
  RP: "pronoun (I, you, he, she, it)",
  RR: "pronoun (who, which)",
};

const GENDERS: Record<string, string> = {
  ὁ: "masculine",
  ἡ: "feminine",
  τό: "neuter",
  "ὁ/ἡ": "masculine or feminine",
  "ἡ/ὁ": "masculine or feminine",
  "ὁ/τό": "masculine or neuter",
  "τό/ὁ": "masculine or neuter",
  οἱ: "masculine, plural",
  αἱ: "feminine, plural",
  τά: "neuter, plural",
};

/** Lowercase with accents and breathings removed, for comparing endings. */
export function bare(word: string): string {
  return word.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const IRREGULAR = "irregular forms";
const FIXED = "does not change form";

function nounModel(nom: string, gen: string): { model: string; note: string } {
  const n = bare(nom);
  const g = bare(gen);
  const is = (model: string) => ({ model, note: "" });
  if (g === "ων" && n.endsWith("α")) return is("ἔργον"); // plural-only neuter
  if (g === "ου" || g.endsWith("ου")) {
    if (n.endsWith("ους")) return { model: "", note: IRREGULAR }; // Ἰησοῦς
    if (n.endsWith("ος")) return is("λόγος");
    if (n.endsWith("ον")) return is("ἔργον");
    if (n.endsWith("ης")) return is("μαθητής");
    if (n.endsWith("ας")) return is("Ἠλίας");
    if (n.endsWith("α")) return is("ἔργον"); // plural-only neuter, e.g. Ἱεροσόλυμα, ων, τά
    return { model: "", note: "" };
  }
  if (g === "ης" || g.endsWith("ης")) {
    if (n.endsWith("η")) return is("φωνή");
    if (n.endsWith("α")) return is("δόξα");
    return { model: "", note: "" };
  }
  if (g === "ας" || g.endsWith("ας"))
    return n.endsWith("α") ? is("ἡμέρα") : { model: "", note: "" };
  // Names like Ἰούδας, α and Σατανᾶς, ᾶ
  if ((g === "α" || g === "ω") && (n.endsWith("ας") || n.endsWith("ως"))) return is("Ἰούδας");
  if (g.endsWith("ματος") || (g === "ατος" && n.endsWith("μα"))) return is("ὄνομα");
  if (g.endsWith("εως")) {
    if (n.endsWith("ευς")) return is("βασιλεύς");
    if (n.endsWith("ις")) return is("πόλις");
    return { model: "", note: "" };
  }
  if (g.endsWith("ους") && n.endsWith("ος")) return is("ἔθνος");
  if (g.endsWith("τρος") && n.endsWith("ηρ")) return is("πατήρ");
  if (g.endsWith("δρος") || g.endsWith("ναικος")) return { model: "", note: IRREGULAR }; // ἀνήρ, γυνή
  if (g.endsWith("ος")) return is("σάρξ");
  return { model: "", note: "" };
}

function adjectiveModel(rest: string[]): { model: string; note: string } {
  const r = rest.map(bare);
  const is = (model: string) => ({ model, note: "" });
  if (r.length === 0) return { model: "", note: FIXED };
  if (r.length === 2 && r[0] === "η" && r[1] === "ον") return is("ἀγαθός");
  if (r.length === 2 && r[0] === "α" && r[1] === "ον") return is("ἅγιος");
  if (r.length === 1 && r[0] === "ον") return is("αἰώνιος");
  if (r.length === 1 && r[0] === "ες") return is("ἀληθής");
  return { model: "", note: IRREGULAR };
}

/**
 * Grammar for a lemma.
 * @param lemma MorphGNT lemma.
 * @param pos The lemma's most common MorphGNT part of speech ("N-", "V-", "RP"…).
 * @param headword Dictionary form, e.g. "λόγος, ου, ὁ" or "ἀγαθός, ή, όν".
 */
export function grammarOf(lemma: string, pos: string, headword: string): Grammar {
  const parts = headword.split(",").map((p) => p.trim());
  const articleIndex = parts.findIndex((p, i) => i > 0 && GENDERS[p] !== undefined);
  const article = articleIndex > 0 ? GENDERS[parts[articleIndex] ?? ""] : undefined;
  const posLabel = POS_LABELS[pos] ?? "word";
  // Extra forms listed in the headword ("acc. οῦν, dat. οῦ") mean the forms do not follow a model.
  const extraForms = parts.some((p) => /^(gen|dat|acc|voc)\./.test(p));

  // Noun-like headword: "nominative, genitive, article", or "name, article".
  if (article !== undefined && (pos === "N-" || pos === "A-")) {
    const label = `${posLabel} · ${article}`;
    if (articleIndex === 1) return { label, model: "", note: FIXED };
    if (extraForms) return { label, model: "", note: IRREGULAR };
    const { model, note } = nounModel(parts[0] ?? "", parts[1] ?? "");
    return { label, model, note };
  }
  if (pos === "N-") {
    return { label: posLabel, model: "", note: parts.length === 1 ? FIXED : "" };
  }
  if (pos === "A-") {
    const { model, note } = adjectiveModel(parts.slice(1));
    return { label: posLabel, model, note };
  }
  if (pos === "V-") {
    return { label: posLabel, model: "", note: bare(lemma).endsWith("μαι") ? "middle forms" : "" };
  }
  return { label: posLabel, model: "", note: "" };
}
