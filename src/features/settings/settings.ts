import type { Settings } from "../../types/store";

/** The choices for new words a day. */
export const NEW_CARD_CHOICES = [5, 6, 7, 8, 9, 10] as const;

const db = () => import("../../lib/db");

export async function loadSettings(): Promise<Settings> {
  return (await db()).getSettings();
}

export async function setNewCardsPerDay(value: number): Promise<void> {
  const { db: store } = await db();
  await store.settings.update("settings", { newCardsPerDay: value });
}

/** Retire the letter deck (its cards stop showing), or bring it back. */
export async function setLettersRetired(retired: boolean): Promise<void> {
  const { db: store } = await db();
  await store.transaction("rw", store.settings, store.cards, async () => {
    await store.settings.update("settings", { lettersRetired: retired });
    await store.cards.where("kind").equals("letter").modify({ retired });
  });
}

/** How much this app stores, in MB, if the browser says. */
export async function storageUsedMb(): Promise<number | undefined> {
  const estimate = await navigator.storage?.estimate?.().catch(() => undefined);
  return estimate?.usage === undefined ? undefined : estimate.usage / 1_000_000;
}
