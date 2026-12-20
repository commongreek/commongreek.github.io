import { describe, expect, it } from "vitest";
import {
  bookInfo,
  buildBook,
  buildExamples,
  buildLexicon,
  makeLookup,
  missingMeanings,
  splitExamples,
} from "./build.ts";
import type { LexEntry } from "./lexemes.ts";
import { parseMorphFile } from "./morphgnt.ts";

const LEXEMES = new Map<string, LexEntry>([
  ["λόγος", { headword: "λόγος, ου, ὁ", gloss: "a word" }],
  ["ἐν", { headword: "ἐν", gloss: "in" }],
  ["ἀρχή", { headword: "ἀρχή, ῆς, ἡ", gloss: "a beginning" }],
  ["εἰμί", { headword: "εἰμί", gloss: "I am" }],
  ["ὁ", { headword: "ὁ, ἡ, τό", gloss: "the" }],
  ["πῶς", { headword: "πῶς", gloss: "how" }],
  ["ὀδυνάομαι", { headword: "ὀδυνάω", gloss: "I torment" }],
]);

const OVERRIDES = {
  ὀδυνάομαι: { headword: "ὀδυνάομαι", gloss: "I am in pain" },
  συναπάγομαι: { gloss: "I am carried away with" },
};

const JOHN = parseMorphFile(`040101 P- -------- Ἐν Ἐν ἐν ἐν
040101 N- ----DSF- ἀρχῇ ἀρχῇ ἀρχῇ ἀρχή
040101 V- 3IAI-S-- ἦν ἦν ἦν εἰμί
040101 RA ----NSM- ὁ ὁ ὁ ὁ
040101 N- ----NSM- λόγος, λόγος λόγος λόγος
040102 RD ----NSM- οὗτος οὗτος οὗτος οὗτος
040102 V- 3IAI-S-- ἦν ἦν ἦν εἰμί
040201 C- -------- Καὶ Καὶ καί καί
`);

const lookup = makeLookup(LEXEMES, OVERRIDES);

describe("lemma lookup", () => {
  it("finds exact lemma matches only", () => {
    expect(lookup("λόγος")?.gloss).toBe("a word");
    // πώς ("somehow") must not take the meaning of πῶς ("how")
    expect(lookup("πώς")).toBeUndefined();
  });

  it("lets an override replace or add a meaning", () => {
    expect(lookup("ὀδυνάομαι")).toEqual({ headword: "ὀδυνάομαι", gloss: "I am in pain" });
    expect(lookup("συναπάγομαι")).toEqual({
      headword: "συναπάγομαι",
      gloss: "I am carried away with",
    });
  });
});

describe("buildBook", () => {
  const book = buildBook({ id: "John", name: "John", file: "64-Jn-morphgnt.txt" }, JOHN, lookup);

  it("groups words by chapter and verse", () => {
    expect(book.verses.map(([c, v, t]) => [c, v, t.length])).toEqual([
      [1, 1, 5],
      [1, 2, 2],
      [2, 1, 1],
    ]);
  });

  it("lists each lemma once, with its meaning, and points words at it", () => {
    expect(book.lemmas.map((l) => l[0])).toEqual([
      "ἐν",
      "ἀρχή",
      "εἰμί",
      "ὁ",
      "λόγος",
      "οὗτος",
      "καί",
    ]);
    expect(book.lemmas[4]).toEqual(["λόγος", "a word"]);
    expect(book.verses[0]?.[2][4]).toEqual(["λόγος,", "λόγος", 4, "N-----NSM-"]);
  });

  it("summarizes the book", () => {
    expect(bookInfo(book)).toEqual({ id: "John", name: "John", chapters: 2, verses: 3, tokens: 8 });
  });
});

describe("buildLexicon", () => {
  const lexicon = buildLexicon([JOHN, JOHN.slice(0, 3)], lookup);

  it("counts words across books", () => {
    expect(lexicon.tokens).toBe(11);
  });

  it("puts the most frequent lemma first, with headword, meaning and grammar", () => {
    expect(lexicon.entries[0]).toEqual(["εἰμί", "I am", "εἰμί", 3, "V-", "verb", "", ""]);
    const logos = lexicon.entries.find((e) => e[0] === "λόγος");
    expect(logos?.slice(4)).toEqual(["N-", "noun · masculine", "λόγος", ""]);
    const counts = lexicon.entries.map((e) => e[3]);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it("reports lemmas with no meaning", () => {
    // οὗτος and καί are not in the test lexicon
    expect(missingMeanings(lexicon).sort()).toEqual(["καί", "οὗτος"].sort());
  });
});

describe("buildExamples", () => {
  const john = buildBook({ id: "John", name: "John", file: "64-Jn-morphgnt.txt" }, JOHN, lookup);
  const lexicon = buildLexicon([JOHN], lookup);
  const examples = buildExamples([john], lexicon, (book, c, v) =>
    c === 1 && v === 1 ? `${book.name} ${c}:${v} in English` : "",
  );

  it("gives every lemma an example, in lexicon order, with the word marked", () => {
    expect(examples).toHaveLength(lexicon.entries.length);
    const i = lexicon.entries.findIndex((e) => e[0] === "λόγος");
    const [book, chapter, verse, text, word] = examples[i] ?? [];
    expect([book, chapter, verse]).toEqual(["John", 1, 1]);
    expect(text?.split(" ")[word ?? -1]).toBe("λόγος,");
    expect(examples[i]?.[5]).toBe("John 1:1 in English");
  });

  it("prefers a verse with English, then a verse of 5 to 25 words", () => {
    // εἰμί is in 1:1 (5 words) and 1:2 (2 words): 1:1 wins.
    const i = lexicon.entries.findIndex((e) => e[0] === "εἰμί");
    expect(examples[i]?.slice(0, 3)).toEqual(["John", 1, 1]);
  });

  it("splits examples into files by frequency rank", () => {
    const first = examples[0];
    if (!first) throw new Error("no examples");
    const files = splitExamples(Array.from({ length: 1200 }, () => first));
    expect(files.map((f) => [f.start, f.examples.length])).toEqual([
      [0, 500],
      [500, 500],
      [1000, 200],
    ]);
  });
});
