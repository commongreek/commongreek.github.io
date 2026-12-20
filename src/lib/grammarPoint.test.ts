import { describe, expect, it } from "vitest";
import type { BookFile, PassageEntry, Token } from "../types/data";
import { grammarPoint } from "./grammarPoint";

const tok = (text: string, morph: string): Token => [text, text, 0, morph];
const book: BookFile = {
  format: 4,
  id: "John",
  name: "John",
  lemmas: [["x", "x"]],
  verses: [
    [1, 1, [tok("ἦν", "V-3IAI-S--"), tok("ὁ", "RA----NSM-")]],
    [1, 2, [tok("ἦν", "V-3IAI-S--"), tok("ἐγένετο", "V-3AMI-S--")]],
    [1, 3, [tok("καί", "C---------")]],
    [1, 4, [tok("ἐγένετο", "V-3AMI-S--")]],
    [1, 5, [tok("ἦν", "V-3IAI-S--")]],
  ],
};
const passage: PassageEntry = ["John", 1, 1, 1, 2, 4, []];

describe("grammarPoint", () => {
  it("picks a verb form from the passage, the same one all day", () => {
    const a = grammarPoint(book, passage, "2026-12-20");
    expect(a?.form.token[3]).toMatch(/^V-/);
    expect(grammarPoint(book, passage, "2026-12-20")?.form).toEqual(a?.form);
  });

  it("finds the same form in other verses, nearest first", () => {
    const forms = ["2026-12-20", "2026-12-21", "2026-12-22"].map((d) =>
      grammarPoint(book, passage, d),
    );
    const imperfect = forms.find((g) => g?.form.token[3] === "V-3IAI-S--");
    expect(imperfect?.examples.map((e) => e.verse)).toEqual([2, 5]);
    const aorist = forms.find((g) => g?.form.token[3] === "V-3AMI-S--");
    expect(aorist?.examples.map((e) => [e.verse, e.index])).toEqual([[4, 0]]);
  });

  it("returns nothing for a passage with no verbs", () => {
    expect(grammarPoint(book, ["John", 1, 3, 1, 3, 1, []], "2026-12-20")).toBeUndefined();
  });
});
