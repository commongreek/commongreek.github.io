import { describe, expect, it } from "vitest";
import { parseBsb } from "./bsb";

const SAMPLE =
  "\uFEFFThe Holy Bible, Berean Standard Bible, BSB is produced in cooperation with … \t\r\n" +
  "This text of God's Word has been dedicated to the public domain.\t\r\n" +
  "Verse\tBerean Standard Bible\r\n" +
  "Mark 7:16\t\r\n" +
  "Mark 8:21\tThen He asked them, “Do you still not understand?”\r\n" +
  "1 John 1:1\tThat which was from the beginning…\r\n";

describe("parseBsb", () => {
  const verses = parseBsb(SAMPLE);
  it("reads verses by reference, skipping the header and empty verses", () => {
    expect([...verses.keys()]).toEqual(["Mark 8:21", "1 John 1:1"]);
    expect(verses.get("Mark 8:21")).toBe("Then He asked them, “Do you still not understand?”");
  });
});
