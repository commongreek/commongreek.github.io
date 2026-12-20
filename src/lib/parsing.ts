import type { TermId } from "./glossary";

// MorphGNT codes in plain words. A token's morph is the part of speech (2 letters)
// plus 8 parsing letters: person, tense, voice, mood, case, number, gender, degree.

/** Plain text, or a grammar term to show with its definition. */
export type Part = string | { term: TermId };

const POS: Record<string, string> = {
  "A-": "adjective",
  "C-": "conjunction",
  "D-": "adverb",
  "I-": "interjection",
  "N-": "noun",
  "P-": "preposition",
  RA: "article (the)",
  RD: "pronoun (this, that)",
  RI: "pronoun (who? what? / someone)",
  RP: "pronoun (I, you, he, she, it)",
  RR: "pronoun (who, which)",
  "V-": "verb",
  "X-": "particle",
};

const TENSE: Record<string, TermId> = {
  P: "present",
  I: "imperfect",
  F: "future",
  A: "aorist",
  X: "perfect",
  Y: "pluperfect",
};
const VOICE: Record<string, TermId> = { A: "active", M: "middle", P: "passive" };
const MOOD: Record<string, TermId> = {
  I: "indicative",
  S: "subjunctive",
  D: "imperative",
  O: "optative",
  N: "infinitive",
  P: "participle",
};
const CASE: Record<string, TermId> = {
  N: "nominative",
  G: "genitive",
  D: "dative",
  A: "accusative",
  V: "vocative",
};
const DEGREE: Record<string, TermId> = { C: "comparative", S: "superlative" };
const NUMBER: Record<string, string> = { S: "singular", P: "plural" };
const GENDER: Record<string, string> = { M: "masculine", F: "feminine", N: "neuter" };
const PERSON: Record<string, string> = {
  "1S": "I (1st person singular)",
  "2S": "you (2nd person singular)",
  "3S": "he, she, it (3rd person singular)",
  "1P": "we (1st person plural)",
  "2P": "you all (2nd person plural)",
  "3P": "they (3rd person plural)",
};

/** The parts to show, in order, to be joined with " · ". */
export function describeMorph(morph: string): Part[] {
  const pos = morph.slice(0, 2);
  const [person, tense, voice, mood, kase, number, gender, degree] = morph.slice(2).split("");
  const parts: Part[] = [POS[pos] ?? "word"];
  const term = (table: Record<string, TermId>, key: string | undefined) => {
    const id = key && table[key];
    if (id) parts.push({ term: id });
  };
  const text = (table: Record<string, string>, key: string | undefined) => {
    const value = key && table[key];
    if (value) parts.push(value);
  };
  term(TENSE, tense);
  term(VOICE, voice);
  term(MOOD, mood);
  text(PERSON, `${person}${number}`);
  term(CASE, kase);
  if (!PERSON[`${person}${number}`]) text(NUMBER, number);
  text(GENDER, gender);
  term(DEGREE, degree);
  return parts;
}
