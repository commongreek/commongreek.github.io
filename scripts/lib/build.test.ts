import { describe, expect, it } from "vitest";
import { buildBook, buildLexicon, bookInfo, fold, makeLookup, spellings } from "./build.ts";
import type { DodsonEntry } from "./dodson.ts";
import { parseMorphFile } from "./morphgnt.ts";

const DODSON = new Map<string, DodsonEntry>([
  ["λόγος", { headword: "λόγος, ὁ", gloss: "a word" }],
  ["ἐν", { headword: "ἐν", gloss: "in" }],
  ["ἀρχή", { headword: "ἀρχή, ῆς, ἡ", gloss: "a beginning" }],
  ["εἰμί", { headword: "εἰμί", gloss: "I am" }],
  ["οὕτως", { headword: "οὕτως", gloss: "thus" }],
  ["Μωσῆς", { headword: "Μωσῆς, έως, ὁ", gloss: "Moses" }],
  ["ὁ", { headword: "ὁ, ἡ, τό", gloss: "the" }],
]);

const JOHN = parseMorphFile(`040101 P- -------- Ἐν Ἐν ἐν ἐν
040101 N- ----DSF- ἀρχῇ ἀρχῇ ἀρχῇ ἀρχή
040101 V- 3IAI-S-- ἦν ἦν ἦν εἰμί
040101 RA ----NSM- ὁ ὁ ὁ ὁ
040101 N- ----NSM- λόγος, λόγος λόγος λόγος
040102 RD ----NSM- οὗτος οὗτος οὗτος οὗτος
040102 V- 3IAI-S-- ἦν ἦν ἦν εἰμί
040201 C- -------- Καὶ Καὶ καί καί
`);

const lookup = makeLookup(DODSON, { Μωϋσῆς: "Μωσῆς" });

describe("lemma lookup", () => {
  it("expands a bracketed optional letter", () => {
    expect(spellings("οὕτω(ς)")).toEqual(["οὕτω(ς)", "οὕτως", "οὕτω"]);
    expect(spellings("λόγος")).toEqual(["λόγος"]);
  });

  it("finds exact matches, bracket spellings and aliases", () => {
    expect(lookup("λόγος")?.gloss).toBe("a word");
    expect(lookup("οὕτω(ς)")?.gloss).toBe("thus");
    expect(lookup("Μωϋσῆς")?.gloss).toBe("Moses");
    expect(lookup("ἄγνωστος")).toBeUndefined();
  });

  it("ignores accents and case when only one lemma matches", () => {
    expect(fold("Ἀρχή")).toBe("αρχη");
    expect(lookup("αρχη")?.gloss).toBe("a beginning");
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
    expect(book.lemmas[5]).toEqual(["οὗτος", ""]); // not in the test lexicon
    const token = book.verses[0]?.[2][4];
    expect(token).toEqual(["λόγος,", "λόγος", 4, "N-----NSM-"]);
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

  it("puts the most frequent lemma first, with headword and meaning", () => {
    expect(lexicon.entries[0]).toEqual(["εἰμί", "I am", "εἰμί", 3]);
    const counts = lexicon.entries.map((e) => e[3]);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });
});
