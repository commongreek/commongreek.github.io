import { Dexie, type EntityTable } from "dexie";
import type {
  Passage,
  Recording,
  ReviewEntry,
  RoutineDay,
  Settings,
  StudyCard,
} from "../types/store";

/** All user data. See src/types/store.ts for the row types. */
export class StudyDb extends Dexie {
  cards!: EntityTable<StudyCard, "id">;
  passages!: EntityTable<Passage, "id">;
  reviews!: EntityTable<ReviewEntry, "id">;
  recordings!: EntityTable<Recording, "id">;
  routine!: EntityTable<RoutineDay, "date">;
  settings!: EntityTable<Settings, "id">;

  constructor(name = "common-greek") {
    super(name);
    // Only indexed fields are listed. Add a new version() to change this; never edit old ones.
    this.version(1).stores({
      cards: "id, kind, due",
      passages: "id, due",
      reviews: "++id, [target+targetId], review",
      recordings: "++id, passageId, created",
      routine: "date",
      settings: "id",
    });
    // Version 2: FSRS-7 state (ts-fsrs 6) uses dueAt and reviewTime. The tables were
    // still empty when this changed, so no data needs converting.
    this.version(2).stores({
      cards: "id, kind, dueAt",
      passages: "id, dueAt",
      reviews: "++id, [target+targetId], reviewTime",
    });
  }
}

export const DEFAULT_SETTINGS: Omit<Settings, "firstRun"> = {
  id: "settings",
  newCardsPerDay: 7,
  lettersRetired: false,
};

export const db = new StudyDb();

/** The settings row; made with defaults on first run. */
export async function getSettings(): Promise<Settings> {
  return db.transaction("rw", db.settings, async () => {
    const row = await db.settings.get("settings");
    if (row) return { ...DEFAULT_SETTINGS, ...row }; // fields added later get their defaults
    const fresh: Settings = { ...DEFAULT_SETTINGS, firstRun: new Date() };
    await db.settings.add(fresh);
    return fresh;
  });
}
