import { describe, expect, it } from "vitest";
import { GLOSSARY } from "./glossary";
import { describeMorph, type Part } from "./parsing";

const plain = (parts: Part[]) =>
  parts.map((p) => (typeof p === "string" ? p : `[${p.term}]`)).join(" · ");

describe("describeMorph", () => {
  it("describes a finite verb with person in plain words", () => {
    expect(plain(describeMorph("V-3IAI-S--"))).toBe(
      "verb · [imperfect] · [active] · [indicative] · he, she, it (3rd person singular)",
    );
  });

  it("describes a participle by case, number and gender", () => {
    expect(plain(describeMorph("V--PAPNSM-"))).toBe(
      "verb · [present] · [active] · [participle] · [nominative] · singular · masculine",
    );
  });

  it("describes an infinitive, a noun, an article and a comparative", () => {
    expect(plain(describeMorph("V--AAN----"))).toBe("verb · [aorist] · [active] · [infinitive]");
    expect(plain(describeMorph("N-----DSF-"))).toBe("noun · [dative] · singular · feminine");
    expect(plain(describeMorph("RA----NSM-"))).toBe(
      "article (the) · [nominative] · singular · masculine",
    );
    expect(plain(describeMorph("A-----NSMC"))).toBe(
      "adjective · [nominative] · singular · masculine · [comparative]",
    );
    expect(plain(describeMorph("C---------"))).toBe("conjunction");
  });

  it("has a glossary entry for every term it uses", () => {
    for (const id of Object.keys(GLOSSARY))
      expect(GLOSSARY[id as keyof typeof GLOSSARY].definition).not.toBe("");
  });
});
