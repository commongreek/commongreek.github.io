import { describe, expect, it } from "vitest";
import { parseDodson } from "./dodson.ts";

const XML = `<TEI>
      <entry n="Ἀαρών | 0002">
            <orth>Ἀαρών, ὁ</orth>
            <def role="brief">Aaron</def>
            <def role="full">Aaron, son of Amram.</def>
      </entry>
      <entry n="Ἀβαδδών | 0003">
            <orth>Ἀβαδδών, ὁ</orth>
            <def role="brief">Abaddon &amp; destroyer</def>
            <def role="full">Abaddon, Destroyer or "place of destruction"
                  (personified).</def>
      </entry>
      <entry n="Ἀαρών | 9999">
            <orth>Ἀαρών</orth>
            <def role="brief">second entry</def>
      </entry>
</TEI>`;

describe("parseDodson", () => {
  const map = parseDodson(XML);

  it("maps each lemma to its headword and short meaning", () => {
    expect(map.get("Ἀαρών")).toEqual({ headword: "Ἀαρών, ὁ", gloss: "Aaron" });
  });

  it("decodes XML entities", () => {
    expect(map.get("Ἀβαδδών")?.gloss).toBe("Abaddon & destroyer");
  });

  it("keeps the first entry when a lemma repeats", () => {
    expect(map.size).toBe(2);
    expect(map.get("Ἀαρών")?.gloss).toBe("Aaron");
  });
});
