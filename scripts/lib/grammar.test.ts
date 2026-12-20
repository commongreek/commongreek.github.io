import { describe, expect, it } from "vitest";
import { grammarOf } from "./grammar.ts";

const g = (lemma: string, pos: string, headword: string) => {
  const r = grammarOf(lemma, pos, headword);
  return [r.label, r.model, r.note];
};

describe("grammarOf: nouns", () => {
  it("names a model word for each common pattern", () => {
    expect(g("λόγος", "N-", "λόγος, ου, ὁ")).toEqual(["noun · masculine", "λόγος", ""]);
    expect(g("ὁδός", "N-", "ὁδός, οῦ, ἡ")).toEqual(["noun · feminine", "λόγος", ""]);
    expect(g("ἔργον", "N-", "ἔργον, ου, τό")).toEqual(["noun · neuter", "ἔργον", ""]);
    expect(g("φωνή", "N-", "φωνή, ῆς, ἡ")).toEqual(["noun · feminine", "φωνή", ""]);
    expect(g("ἡμέρα", "N-", "ἡμέρα, ας, ἡ")).toEqual(["noun · feminine", "ἡμέρα", ""]);
    expect(g("θάλασσα", "N-", "θάλασσα, ης, ἡ")).toEqual(["noun · feminine", "δόξα", ""]);
    expect(g("μαθητής", "N-", "μαθητής, οῦ, ὁ")).toEqual(["noun · masculine", "μαθητής", ""]);
    expect(g("πνεῦμα", "N-", "πνεῦμα, ατος, τό")).toEqual(["noun · neuter", "ὄνομα", ""]);
    expect(g("πίστις", "N-", "πίστις, εως, ἡ")).toEqual(["noun · feminine", "πόλις", ""]);
    expect(g("βασιλεύς", "N-", "βασιλεύς, έως, ὁ")).toEqual(["noun · masculine", "βασιλεύς", ""]);
    expect(g("ἔθνος", "N-", "ἔθνος, ους, τό")).toEqual(["noun · neuter", "ἔθνος", ""]);
    expect(g("σάρξ", "N-", "σάρξ, σαρκός, ἡ")).toEqual(["noun · feminine", "σάρξ", ""]);
    expect(g("μήτηρ", "N-", "μήτηρ, μητρός, ἡ")).toEqual(["noun · feminine", "πατήρ", ""]);
  });

  it("marks irregular and unchanging nouns", () => {
    expect(g("ἀνήρ", "N-", "ἀνήρ, ἀνδρός, ὁ")[2]).toBe("irregular forms");
    expect(g("γυνή", "N-", "γυνή, γυναικός, ἡ")[2]).toBe("irregular forms");
    expect(g("Ἰησοῦς", "N-", "Ἰησοῦς, οῦ, ὁ, acc. οῦν, dat. οῦ, voc. οῦ")).toEqual([
      "noun · masculine",
      "",
      "irregular forms",
    ]);
    expect(g("Ἠλίας", "N-", "Ἠλίας, ου, ὁ")[1]).toBe("Ἠλίας");
    expect(g("Ἰούδας", "N-", "Ἰούδας, α, ὁ")[1]).toBe("Ἰούδας");
    expect(g("Σατανᾶς", "N-", "Σατανᾶς, ᾶ, ὁ")[1]).toBe("Ἰούδας");
    expect(g("Ἱεροσόλυμα", "N-", "Ἱεροσόλυμα, ων, τά")).toEqual([
      "noun · neuter, plural",
      "ἔργον",
      "",
    ]);
    expect(g("πλοῦτος", "N-", "πλοῦτος, ου, ὁ/τό")).toEqual([
      "noun · masculine or neuter",
      "λόγος",
      "",
    ]);
    expect(g("Ἰερουσαλήμ", "N-", "Ἰερουσαλήμ, ἡ")).toEqual([
      "noun · feminine",
      "",
      "does not change form",
    ]);
    expect(g("ῥαββί", "N-", "ῥαββί")).toEqual(["noun", "", "does not change form"]);
    expect(g("θεός", "N-", "θεός, ου, ὁ/ἡ")).toEqual(["noun · masculine or feminine", "λόγος", ""]);
  });
});

describe("grammarOf: other words", () => {
  it("describes adjectives by a model word", () => {
    expect(g("ἄλλος", "A-", "ἄλλος, η, ον")).toEqual(["adjective", "ἀγαθός", ""]);
    expect(g("ἅγιος", "A-", "ἅγιος, α, ον")).toEqual(["adjective", "ἅγιος", ""]);
    expect(g("ἔρημος", "A-", "ἔρημος, ον")).toEqual(["adjective", "αἰώνιος", ""]);
    expect(g("ἀληθής", "A-", "ἀληθής, ές")).toEqual(["adjective", "ἀληθής", ""]);
    expect(g("πᾶς", "A-", "πᾶς, πάσα, πᾶν, gen. παντός, πάσης, παντός")[2]).toBe("irregular forms");
    expect(g("δύο", "A-", "δύο")[2]).toBe("does not change form");
  });

  it("labels verbs, pronouns and small words in plain words", () => {
    expect(g("λέγω", "V-", "λέγω")).toEqual(["verb", "", ""]);
    expect(g("ἔρχομαι", "V-", "ἔρχομαι")).toEqual(["verb", "", "middle forms"]);
    expect(g("οὗτος", "RD", "οὗτος, αὕτη, τοῦτο")[0]).toBe("pronoun (this, that)");
    expect(g("ὁ", "RA", "ὁ, ἡ, τό")[0]).toBe("article (the)");
    expect(g("καί", "C-", "καί")[0]).toBe("conjunction");
  });
});
