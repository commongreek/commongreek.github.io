import { describe, expect, it } from "vitest";
import { LETTERS } from "./letters";

describe("letter deck", () => {
  it("has all 24 letters and 7 letter pairs, each once", () => {
    const keys = LETTERS.map((l) => l.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(keys.filter((k) => [...k].length === 1)).toHaveLength(24);
    expect(keys.filter((k) => [...k].length === 2)).toHaveLength(7);
  });

  it("gives every card a sound and a hint", () => {
    for (const l of LETTERS) {
      expect(l.ipa, l.key).not.toBe("");
      expect(l.hint, l.key).not.toBe("");
    }
  });
});
