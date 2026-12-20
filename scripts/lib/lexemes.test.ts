import { describe, expect, it } from "vitest";
import { parseLexemes, parseValue } from "./lexemes.ts";

const YAML = `Ἀαρών:
    pos: N
    full-citation-form: Ἀαρών, ὁ
    dodson-entry: Ἀαρών, ὁ
    strongs: 2
    gloss: Aaron
ἀγαπάω:
    pos: V
    dodson-entry: ἀγαπάω
    gloss: I love
ἄπειμι:
    pos: V
    gloss: ['I am absent', 'I go away, depart']
μαραναθά:
    pos: X
    gloss: "marana (Aramaic: our Lord)"
μήν/N:
    pos: N
    full-citation-form: μήν, ηνός, ὁ
    gloss: a month
μήν/X:
    pos: X
    gloss: certainly
`;

describe("parseValue", () => {
  it("reads plain, quoted and list values", () => {
    expect(parseValue("I love")).toBe("I love");
    expect(parseValue('"a: b"')).toBe("a: b");
    expect(parseValue("'it''s'")).toBe("it's");
    expect(parseValue("['one', 'two, three']")).toBe("one; two, three");
  });
});

describe("parseLexemes", () => {
  const map = parseLexemes(YAML);

  it("uses the full citation form as headword, then the Dodson form, then the lemma", () => {
    expect(map.get("Ἀαρών")).toEqual({ headword: "Ἀαρών, ὁ", gloss: "Aaron" });
    expect(map.get("ἀγαπάω")?.headword).toBe("ἀγαπάω");
    expect(map.get("ἄπειμι")?.headword).toBe("ἄπειμι");
  });

  it("joins a list of meanings and reads quoted meanings", () => {
    expect(map.get("ἄπειμι")?.gloss).toBe("I am absent; I go away, depart");
    expect(map.get("μαραναθά")?.gloss).toBe("marana (Aramaic: our Lord)");
  });

  it("merges lemmas split by part of speech", () => {
    expect(map.get("μήν")).toEqual({
      headword: "μήν, ηνός, ὁ",
      gloss: "a month (noun); certainly (particle)",
    });
    expect(map.has("μήν/N")).toBe(false);
  });
});
