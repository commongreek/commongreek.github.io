import { describe, expect, it } from "vitest";
import { parseRoute, sectionHref, SECTIONS } from "./sections";

describe("parseRoute", () => {
  it("maps each section href back to its id", () => {
    for (const s of SECTIONS) expect(parseRoute(sectionHref(s.id))).toBe(s.id);
  });

  it("sends an empty or unknown hash to Today", () => {
    expect(parseRoute("")).toBe("today");
    expect(parseRoute("#/")).toBe("today");
    expect(parseRoute("#/nope")).toBe("today");
  });

  it("ignores extra path parts and queries", () => {
    expect(parseRoute("#/read/john/1")).toBe("read");
    expect(parseRoute("#/vocab?x=1")).toBe("vocab");
  });

  it("keeps the five sections in the order from the design", () => {
    expect(SECTIONS.map((s) => s.label)).toEqual(["Today", "Vocab", "Read", "Speak", "Progress"]);
  });
});
