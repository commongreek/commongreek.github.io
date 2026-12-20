import { describe, expect, it } from "vitest";
import { cardId, localDate, parsePassageId, passageId } from "./ids";

describe("ids", () => {
  it("makes card ids in NFC form", () => {
    expect(cardId("lemma", "λο\u0301γος")).toBe("lemma:λόγος");
    expect(cardId("letter", "α")).toBe("letter:α");
  });

  it("round-trips passage ids", () => {
    const ref = {
      book: "John" as const,
      start: [1, 1] as [number, number],
      end: [1, 5] as [number, number],
    };
    expect(passageId(ref)).toBe("John.1.1-1.5");
    expect(parsePassageId("John.1.1-1.5")).toEqual(ref);
    expect(parsePassageId("1Cor.13.1-13.13").book).toBe("1Cor");
  });

  it("rejects a bad passage id", () => {
    expect(() => parsePassageId("John 1:1-5")).toThrow();
  });

  it("uses the local date, not UTC", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(localDate(new Date(2026, 11, 31, 0, 1))).toBe("2026-12-31");
  });
});
