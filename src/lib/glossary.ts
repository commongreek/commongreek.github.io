// Grammar terms the learner needs, with a one-sentence plain definition and an example.
// Shown with a blue dotted underline; tap to open (docs/design.md, "Glossary terms").

export type TermId =
  | "present"
  | "imperfect"
  | "future"
  | "aorist"
  | "perfect"
  | "pluperfect"
  | "active"
  | "middle"
  | "passive"
  | "indicative"
  | "subjunctive"
  | "imperative"
  | "optative"
  | "infinitive"
  | "participle"
  | "nominative"
  | "genitive"
  | "dative"
  | "accusative"
  | "vocative"
  | "comparative"
  | "superlative";

export interface Term {
  definition: string;
  example: string;
}

export const GLOSSARY: Record<TermId, Term> = {
  present: {
    definition: "An action that is going on, now or as a habit.",
    example: "λέγω: I say, I am saying",
  },
  imperfect: {
    definition: "An action that was going on in the past, or happened again and again.",
    example: "ἔλεγεν: he was saying, he used to say",
  },
  future: { definition: "An action that will happen.", example: "λύσω: I will loose" },
  aorist: {
    definition:
      "An action seen as one whole event, without saying how long it took. In statements it is usually past.",
    example: "εἶπεν: he said",
  },
  perfect: {
    definition: "An action finished in the past whose result still stands.",
    example: "γέγραπται: it has been written (and stands written)",
  },
  pluperfect: {
    definition: "A finished action whose result stood at a time in the past.",
    example: "ᾔδει: he knew (had come to know)",
  },
  active: { definition: "The subject does the action.", example: "λύω: I loose" },
  middle: {
    definition:
      "The subject does the action for itself or to itself. Some verbs are only middle in form but active in meaning.",
    example: "ἔρχομαι: I come",
  },
  passive: { definition: "The action is done to the subject.", example: "λύομαι: I am loosed" },
  indicative: {
    definition: "A plain statement or question about what is.",
    example: "πιστεύεις: you believe",
  },
  subjunctive: {
    definition: "What may or should happen, often after ἵνα (so that) or ἐάν (if).",
    example: "ἵνα πιστεύσωσιν: so that they may believe",
  },
  imperative: { definition: "A command or request.", example: "ἔρχου: come!" },
  optative: {
    definition: "A wish, and very rare in the New Testament.",
    example: "μὴ γένοιτο: may it never be!",
  },
  infinitive: { definition: "The “to …” form of a verb.", example: "λέγειν: to say" },
  participle: {
    definition: "A verb used like an adjective or a noun: “…ing” or “the one who…”.",
    example: "ὁ πιστεύων: the one who believes",
  },
  nominative: {
    definition: "The form for the subject of the sentence.",
    example: "ὁ λόγος ἦν: the word was",
  },
  genitive: {
    definition: "The “of” form: whose something is, or what it comes from.",
    example: "τοῦ θεοῦ: of God",
  },
  dative: {
    definition: "The “to, for, with, by” form: who receives or how something is done.",
    example: "λέγει αὐτῷ: he says to him",
  },
  accusative: {
    definition: "The form for the object of the verb.",
    example: "ἀγαπᾷ τὸν υἱόν: he loves the son",
  },
  vocative: { definition: "The form for calling someone.", example: "κύριε: Lord!" },
  comparative: { definition: "The “more …” form.", example: "μείζων: greater" },
  superlative: { definition: "The “most …” form.", example: "ἐλάχιστος: least" },
};
