import {
  BACKUP_APP,
  BACKUP_FORMAT,
  backupFileName,
  decodeBackup,
  encodeBackup,
  TABLE_NAMES,
  type Backup,
} from "../../lib/backup";

const db = () => import("../../lib/db");

/** Save all user data to one JSON file (a download). */
export async function exportBackup(): Promise<void> {
  const { db: store } = await db();
  const now = new Date();
  const tables = await store.transaction("r", store.tables, async () => ({
    cards: await store.cards.toArray(),
    passages: await store.passages.toArray(),
    reviews: await store.reviews.toArray(),
    recordings: await store.recordings.toArray(),
    routine: await store.routine.toArray(),
    settings: await store.settings.toArray(),
  }));
  const backup: Backup = {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    dbVersion: store.verno,
    exported: now,
    tables,
  };
  const url = URL.createObjectURL(new Blob([encodeBackup(backup)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = backupFileName(now);
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Read and check a backup file. Nothing is changed yet. */
export async function readBackup(file: File): Promise<Backup> {
  const { db: store } = await db();
  return decodeBackup(await file.text(), store.verno);
}

/** Replace all user data with the backup, in one transaction: all or nothing. */
export async function restoreBackup(backup: Backup): Promise<void> {
  const { db: store } = await db();
  await store.transaction("rw", store.tables, async () => {
    for (const name of TABLE_NAMES) {
      const table = store.table(name);
      await table.clear();
      await table.bulkAdd(backup.tables[name]);
    }
  });
}
