import type { ComponentChildren } from "preact";
import { useEffect, useState } from "preact/hooks";
import { storageStatus } from "../../lib/storage";
import { Placeholder } from "../../lib/ui/Screen";
import type { Settings } from "../../types/store";
import { BackupControls } from "./BackupControls";
import {
  loadSettings,
  NEW_CARD_CHOICES,
  setLettersRetired,
  setNewCardsPerDay,
  storageUsedMb,
} from "./settings";

/** Loaded only when Settings opens. */
export function SettingsBody() {
  const [settings, setSettings] = useState<Settings | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  const reload = () =>
    loadSettings().then(setSettings, (error: unknown) => {
      console.error(error);
      setFailed(true);
    });
  useEffect(() => {
    void reload();
  }, []);

  if (!settings)
    return (
      <Placeholder>
        {failed ? <span role="alert">Your settings could not be loaded.</span> : "Loading…"}
      </Placeholder>
    );

  const save = async (change: Partial<Settings>, write: () => Promise<void>) => {
    const before = settings;
    setSettings({ ...settings, ...change });
    try {
      await write();
    } catch (error) {
      console.error(error);
      setSettings(before);
    }
  };

  return (
    <div class="space-y-6">
      <Group title="Study">
        <div>
          <label for="new-cards" class="font-medium">
            New words a day
          </label>
          <p id="new-cards-help" class="mt-1 text-sm text-muted">
            How many new words Vocabulary adds each day. A change counts from today.
          </p>
          <div class="relative mt-3 inline-block">
            <select
              id="new-cards"
              aria-describedby="new-cards-help"
              value={settings.newCardsPerDay}
              onChange={(e) => {
                const value = Number(e.currentTarget.value);
                void save({ newCardsPerDay: value }, () => setNewCardsPerDay(value));
              }}
              class="min-h-11 appearance-none rounded-xl border border-border bg-surface pr-11 pl-4 text-text"
            >
              {NEW_CARD_CHOICES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            {/* Our own arrow: the native one ignores padding and sits against the border. */}
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
              class="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </div>
        </div>

        <div class="border-t border-border pt-5">
          <h3 class="font-medium">Letter deck</h3>
          <p class="mt-1 text-sm text-muted">
            {settings.lettersRetired
              ? "The letter deck is retired. Its cards are not shown."
              : "Cards for the letters and their sounds. Retire the deck when you can read words without stopping to think about the letters."}
          </p>
          <button
            type="button"
            onClick={() => {
              const retired = !settings.lettersRetired;
              void save({ lettersRetired: retired }, () => setLettersRetired(retired));
            }}
            class="mt-3 min-h-11 rounded-xl border border-border bg-surface px-4 font-medium hover:bg-accent-soft"
          >
            {settings.lettersRetired ? "Bring the letter deck back" : "Retire the letter deck"}
          </button>
        </div>
      </Group>

      <Group title="Your data">
        <StorageInfo />
        <div class="border-t border-border pt-5">
          <BackupControls onRestored={() => void reload()} />
        </div>
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <section class="rounded-3xl border border-border bg-surface p-6">
      <h2 class="text-lg font-semibold">{title}</h2>
      <div class="mt-4 space-y-5">{children}</div>
    </section>
  );
}

const STATUS_TEXT = {
  checking: "Checking storage…",
  persisted: "Your browser keeps this app's data: it will not clear it to free up space.",
  "not-granted":
    "Your browser has not agreed to keep this app's data, so it could clear it if space runs low. Installing the app helps. Export a backup now and then.",
  unsupported: "This browser cannot promise to keep this app's data. Export a backup now and then.",
} as const;

function StorageInfo() {
  const [used, setUsed] = useState<number | undefined>(undefined);
  useEffect(() => {
    void storageUsedMb().then(setUsed);
  }, []);
  return (
    <div class="text-sm text-muted">
      <p>Everything is saved in this browser only. Nothing is sent to a server.</p>
      <p class="mt-2">{STATUS_TEXT[storageStatus.value]}</p>
      {used !== undefined && (
        <p class="mt-2">Space used: {used < 0.1 ? "less than 0.1" : used.toFixed(1)} MB.</p>
      )}
    </div>
  );
}
