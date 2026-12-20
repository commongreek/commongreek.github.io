import { describe, expect, it } from "vitest";
import { pickMimeType } from "./recorder";

describe("pickMimeType", () => {
  it("uses WebM/Opus where it is supported (Brave)", () => {
    expect(pickMimeType((t) => t.startsWith("audio/webm"))).toBe("audio/webm;codecs=opus");
  });

  it("uses MP4/AAC on Safari", () => {
    expect(pickMimeType((t) => t.startsWith("audio/mp4"))).toBe("audio/mp4;codecs=mp4a.40.2");
    expect(pickMimeType((t) => t === "audio/mp4")).toBe("audio/mp4");
  });

  it("leaves the choice to the browser when nothing matches", () => {
    expect(pickMimeType(() => false)).toBeUndefined();
  });
});
