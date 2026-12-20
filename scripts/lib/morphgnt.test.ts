import { describe, expect, it } from "vitest";
import { parseMorphFile, parseMorphLine, stripVariantMarkers } from "./morphgnt.ts";

describe("parseMorphLine", () => {
  it("reads chapter, verse, morph code, text, normalized form and lemma", () => {
    expect(parseMorphLine("040101 N- ----NSM- λόγος, λόγος λόγος λόγος")).toEqual({
      chapter: 1,
      verse: 1,
      morph: "N-----NSM-",
      text: "λόγος,",
      normalized: "λόγος",
      lemma: "λόγος",
    });
  });

  it("reads two-digit chapters and verses", () => {
    const line = parseMorphLine("042125 V- 3AAI-S-- ἐποίησεν ἐποίησεν ἐποίησε(ν) ποιέω");
    expect([line.chapter, line.verse, line.morph]).toEqual([21, 25, "V-3AAI-S--"]);
  });

  it("stores text in NFC form", () => {
    // ί written as ι + combining acute (NFD)
    const line = parseMorphLine("040101 C- -------- και\u0301 και\u0301 καί καί");
    expect(line.text).toBe("καί".normalize("NFC"));
  });

  it("removes SBLGNT variant markers but keeps punctuation", () => {
    const line = parseMorphLine("010101 N- ----GSM- ⸀χριστοῦ,⸃ χριστοῦ Χριστοῦ Χριστός");
    expect(line.text).toBe("χριστοῦ,");
    expect(stripVariantMarkers("⸀δι’ ⸁⸄αὐτοῦ⸅")).toBe("δι’ αὐτοῦ");
  });

  it("rejects a line with the wrong number of columns", () => {
    expect(() => parseMorphLine("040101 P- -------- Ἐν Ἐν ἐν")).toThrow(/7/);
  });

  it("skips blank lines in a file", () => {
    const file = "040101 P- -------- Ἐν Ἐν ἐν ἐν\n\n040101 N- ----DSF- ἀρχῇ ἀρχῇ ἀρχῇ ἀρχή\n";
    expect(parseMorphFile(file)).toHaveLength(2);
  });
});
