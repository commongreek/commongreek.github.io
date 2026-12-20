// The backup file: every table of the database in one JSON file. Dates and audio bytes
// are not plain JSON, so they are written as {"$date": "…"} and {"$bytes": "<base64>"}
// and turned back into Date and ArrayBuffer on import.

import type {
  Passage,
  Recording,
  ReviewEntry,
  RoutineDay,
  Settings,
  StudyCard,
} from "../types/store";

export const BACKUP_APP = "common-greek";
/** Change this when the backup layout changes; import accepts this version and older. */
export const BACKUP_FORMAT = 1;

export interface BackupTables {
  cards: StudyCard[];
  passages: Passage[];
  reviews: ReviewEntry[];
  recordings: Recording[];
  routine: RoutineDay[];
  settings: Settings[];
}

export const TABLE_NAMES = [
  "cards",
  "passages",
  "reviews",
  "recordings",
  "routine",
  "settings",
] as const satisfies readonly (keyof BackupTables)[];

export interface Backup {
  app: typeof BACKUP_APP;
  format: number;
  /** The database version (Dexie verno) the rows come from. */
  dbVersion: number;
  exported: Date;
  tables: BackupTables;
}

export function encodeBackup(backup: Backup): string {
  return JSON.stringify(backup, function (this: Record<string, unknown>, key, value: unknown) {
    const raw = this[key];
    if (raw instanceof Date) return { $date: raw.toISOString() };
    if (raw instanceof ArrayBuffer) return { $bytes: toBase64(raw) };
    return value;
  });
}

/** Parse and check a backup file. Throws an Error with a plain message if it is not one. */
export function decodeBackup(text: string, maxDbVersion: number): Backup {
  let data: unknown;
  try {
    data = JSON.parse(text, (_key, value: unknown) => {
      if (isObject(value) && typeof value.$date === "string") return new Date(value.$date);
      if (isObject(value) && typeof value.$bytes === "string") return fromBase64(value.$bytes);
      return value;
    });
  } catch {
    throw new Error("This file is not a Common Greek backup.");
  }
  if (!isObject(data) || data.app !== BACKUP_APP || !isObject(data.tables))
    throw new Error("This file is not a Common Greek backup.");
  if (typeof data.format !== "number" || data.format > BACKUP_FORMAT)
    throw new Error("This backup was made by a newer version of the app. Update the app first.");
  if (typeof data.dbVersion !== "number" || data.dbVersion > maxDbVersion)
    throw new Error("This backup was made by a newer version of the app. Update the app first.");
  const tables = data.tables;
  for (const name of TABLE_NAMES) {
    if (!Array.isArray(tables[name]))
      throw new Error(`This backup is damaged: "${name}" is missing.`);
  }
  if (!(data.exported instanceof Date)) throw new Error("This backup is damaged: no export date.");
  return data as unknown as Backup;
}

/** "common-greek-backup-2026-12-20.json" */
export function backupFileName(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `common-greek-backup-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const CHUNK = 0x8000; // String.fromCharCode takes a limited number of arguments
  for (let i = 0; i < bytes.length; i += CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + CHUNK));
  }
  return btoa(binary);
}

function fromBase64(text: string): ArrayBuffer {
  const binary = atob(text);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}
