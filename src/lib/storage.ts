import { signal } from "@preact/signals";

export type StorageStatus = "checking" | "persisted" | "not-granted" | "unsupported";

/** Whether the browser has agreed not to clear this app's data when space runs low. */
export const storageStatus = signal<StorageStatus>("checking");

/**
 * Ask the browser to keep this app's data (navigator.storage.persist()), then make
 * sure the database and the settings row exist. Runs on every start: asking again is
 * harmless, and a browser that said no before (Chromium decides by how much the site
 * is used) can say yes later.
 */
export async function startStorage(): Promise<void> {
  storageStatus.value = await requestPersistence();
  const { getSettings } = await import("./db");
  await getSettings();
}

async function requestPersistence(): Promise<StorageStatus> {
  const storage = navigator.storage as StorageManager | undefined;
  if (!storage?.persist || !storage.persisted) return "unsupported";
  try {
    if (await storage.persisted()) return "persisted";
    return (await storage.persist()) ? "persisted" : "not-granted";
  } catch {
    return "not-granted";
  }
}
