import { describe, expect, it } from "vitest";
import type { RoutineDay, Recording, Settings } from "../types/store";
import { backupFileName, decodeBackup, encodeBackup, type Backup } from "./backup";

const empty = () => ({
  cards: [],
  passages: [],
  reviews: [],
  recordings: [],
  routine: [],
  settings: [],
});

function sample(): Backup {
  const audio = new Uint8Array(70_000).map((_, i) => i % 251).buffer; // bigger than one chunk
  const recording: Recording = {
    id: 1,
    passageId: "John.1.1-1.5",
    kind: "take",
    created: new Date("2026-12-20T10:00:00Z"),
    mimeType: "audio/webm;codecs=opus",
    durationMs: 4200,
    data: audio,
  };
  const day: RoutineDay = {
    date: "2026-12-20",
    done: { vocab: new Date("2026-12-20T09:00:00Z") },
    passagesRead: [],
  };
  const settings: Settings = {
    id: "settings",
    newCardsPerDay: 8,
    lettersRetired: false,
    firstRun: new Date("2026-12-01T08:00:00Z"),
  };
  return {
    app: "common-greek",
    format: 1,
    dbVersion: 2,
    exported: new Date("2026-12-20T12:00:00Z"),
    tables: { ...empty(), recordings: [recording], routine: [day], settings: [settings] },
  };
}

describe("backup file", () => {
  it("round-trips dates and audio bytes", () => {
    const back = decodeBackup(encodeBackup(sample()), 2);
    expect(back).toEqual(sample());
    expect(back.exported).toBeInstanceOf(Date);
    expect(back.tables.routine[0]?.done.vocab).toBeInstanceOf(Date);
    const data = back.tables.recordings[0]?.data;
    expect(data).toBeInstanceOf(ArrayBuffer);
    expect(new Uint8Array(data ?? new ArrayBuffer(0))[300]).toBe(300 % 251);
  });

  it("rejects files that are not backups", () => {
    expect(() => decodeBackup("not json", 2)).toThrow("not a Common Greek backup");
    expect(() => decodeBackup('{"app":"other"}', 2)).toThrow("not a Common Greek backup");
  });

  it("rejects backups from a newer app", () => {
    const text = encodeBackup({ ...sample(), dbVersion: 3 });
    expect(() => decodeBackup(text, 2)).toThrow("newer version");
  });

  it("rejects a backup with a missing table", () => {
    const tables: Partial<Backup["tables"]> = { ...sample().tables };
    delete tables.reviews;
    const text = encodeBackup({ ...sample(), tables: tables as Backup["tables"] });
    expect(() => decodeBackup(text, 2)).toThrow('"reviews" is missing');
  });

  it("names the file by local date", () => {
    expect(backupFileName(new Date(2026, 11, 20, 23, 30))).toBe(
      "common-greek-backup-2026-12-20.json",
    );
  });
});
