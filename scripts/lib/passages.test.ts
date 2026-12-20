import { describe, expect, it } from "vitest";
import type { BookFile, Token } from "../../src/types/data";
import { buildPassages, paragraphStarts, passageRanges } from "./passages";

/** A book whose verses have these word counts, all in chapter 1; every word is lemma 0. */
function book(counts: number[]): BookFile {
  const token: Token = ["λόγος", "λόγος", 0, "N-----NSM-"];
  return {
    format: 4,
    id: "John",
    name: "John",
    lemmas: [["λόγος", "word"]],
    verses: counts.map((n, i) => [1, i + 1, Array.from({ length: n }, () => token)]),
  };
}

const verseRanges = (b: BookFile, starts: [number, number][]) =>
  passageRanges(b, starts).map(([from, to]) => [from + 1, to]); // as verse numbers

describe("paragraphStarts", () => {
  it("takes the first verse number in each paragraph", () => {
    const xml = `<book id="Jn"><p><verse-number id="John 1:1">1:1</verse-number><w>Ἐν</w>
      <verse-number id="John 1:2">2</verse-number></p>
      <p><w>ὃ</w><verse-number id="John 1:4">4</verse-number></p></book>`;
    expect(paragraphStarts(xml)).toEqual([
      [1, 1],
      [1, 4], // the paragraph starts inside 1:3, so it starts at the next whole verse
    ]);
  });
});

describe("passageRanges", () => {
  it("keeps paragraphs of a normal length as they are", () => {
    const b = book([30, 30, 30, 30]);
    expect(
      verseRanges(b, [
        [1, 1],
        [1, 3],
      ]),
    ).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });

  it("splits a long paragraph into equal parts at verse breaks", () => {
    const b = book(Array.from({ length: 10 }, () => 40)); // 400 words → 3 parts
    expect(verseRanges(b, [[1, 1]])).toEqual([
      [1, 3],
      [4, 7],
      [8, 10],
    ]);
  });

  it("joins a tiny paragraph to the next, and a tiny last one to the one before", () => {
    const b = book([10, 40, 40, 5]);
    expect(
      verseRanges(b, [
        [1, 1],
        [1, 2],
        [1, 3],
        [1, 4],
      ]),
    ).toEqual([
      [1, 2],
      [3, 4],
    ]);
  });
});

describe("buildPassages", () => {
  it("gives the reference, the word count and lemma counts as steps", () => {
    const b = book([3, 2]);
    b.lemmas.push(["καί", "and"]);
    const first = b.verses[0];
    if (first) first[2][1] = ["καὶ", "καί", 1, "C---------"];
    const rank = new Map([
      ["καί", 1],
      ["λόγος", 4],
    ]);
    expect(buildPassages(b, [[1, 1]], rank)).toEqual([["John", 1, 1, 1, 2, 5, [1, 1, 3, 4]]]);
  });
});
