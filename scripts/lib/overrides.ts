import type { LexEntry } from "./lexemes.ts";

/**
 * Meanings written for this project, where lexemes.yaml has none or its meaning does
 * not fit New Testament use. Each one is listed in data/README.md with its reason.
 * The headword is optional; without it the lexemes.yaml headword (or the lemma) is kept.
 */
export const GLOSS_OVERRIDES: Record<
  string,
  Partial<LexEntry> & { gloss: string; reason: string }
> = {
  συναπάγομαι: {
    gloss: "I am carried away with; I associate with",
    reason: "No meaning in lexemes.yaml. Uses: Gal 2:13, Rom 12:16.",
  },
  ὀδυνάομαι: {
    headword: "ὀδυνάομαι",
    gloss: "I am in pain, I suffer anguish",
    reason:
      'lexemes.yaml gives the active meaning "I torment, pain"; all NT uses are middle or passive (Luke 2:48; 16:24, 25; Acts 20:38).',
  },
};
