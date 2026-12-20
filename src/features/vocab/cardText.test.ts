import { describe, expect, it } from "vitest";
import type { LexiconEntry } from "../../types/data";
import { frequencyLine, grammarLine, headwordLines, splitExample } from "./cardText";

const entry = (grammar: string, model: string, note: string): LexiconEntry => [
  "x",
  "",
  "",
  1,
  "N-",
  grammar,
  model,
  note,
];

describe("card text", () => {
  it("joins grammar, model word and note", () => {
    expect(grammarLine(entry("noun · masculine", "λόγος", ""))).toBe(
      "noun · masculine · endings like λόγος",
    );
    expect(grammarLine(entry("noun · feminine", "", "irregular forms"))).toBe(
      "noun · feminine · irregular forms",
    );
    expect(grammarLine(entry("conjunction", "", ""))).toBe("conjunction");
  });

  it("says how often a word is used", () => {
    expect(frequencyLine(1)).toBe("Used once in the New Testament");
    expect(frequencyLine(19769)).toBe("Used 19,769 times in the New Testament");
  });

  it("splits a verse around the highlighted word", () => {
    expect(splitExample("ἐν ἀρχῇ ἦν ὁ λόγος", 4)).toEqual(["ἐν ἀρχῇ ἦν ὁ ", "λόγος", ""]);
    expect(splitExample("ἐν ἀρχῇ ἦν", 0)).toEqual(["", "ἐν", " ἀρχῇ ἦν"]);
    expect(splitExample("ἐν ἀρχῇ ἦν", 1)).toEqual(["ἐν ", "ἀρχῇ", " ἦν"]);
  });

  it("puts each part of the headword on its own line", () => {
    expect(headwordLines("λόγος, ου, ὁ")).toEqual({ main: ["λόγος", "ου", "ὁ"], extra: [] });
    expect(headwordLines("καί")).toEqual({ main: ["καί"], extra: [] });
    expect(headwordLines("πᾶς, πάσα, πᾶν, gen. παντός, πάσης, παντός")).toEqual({
      main: ["πᾶς", "πάσα", "πᾶν"],
      extra: ["gen. παντός, πάσης, παντός"],
    });
    expect(headwordLines("νοῦς, νοός, ὁ, acc. νοῦν, dat. νοΐ").extra).toEqual([
      "acc. νοῦν",
      "dat. νοΐ",
    ]);
  });
});
