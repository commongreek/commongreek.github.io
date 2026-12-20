import { useState } from "preact/hooks";
import type { Backup } from "../../lib/backup";
import { exportBackup, readBackup, restoreBackup } from "./backupActions";

type State =
  | { step: "idle"; message?: string; error?: string }
  | { step: "busy"; message: string }
  | { step: "confirm"; backup: Backup };

const BUTTON =
  "inline-flex min-h-11 cursor-pointer items-center rounded-xl border border-border bg-surface px-4 font-medium text-text hover:bg-accent-soft";

/** Export all data to a file, or replace all data with a file (after a confirmation). */
export function BackupControls({ onRestored }: { onRestored: () => void }) {
  const [state, setState] = useState<State>({ step: "idle" });

  const run = async (message: string, work: () => Promise<State>) => {
    setState({ step: "busy", message });
    try {
      setState(await work());
    } catch (error) {
      console.error(error);
      setState({ step: "idle", error: error instanceof Error ? error.message : String(error) });
    }
  };

  const onExport = () =>
    void run("Making the backup…", async () => {
      await exportBackup();
      return { step: "idle", message: "Backup saved. Keep the file somewhere safe." };
    });

  const onFile = (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // so the same file can be chosen again
    if (file)
      void run("Reading the file…", async () => ({
        step: "confirm",
        backup: await readBackup(file),
      }));
  };

  if (state.step === "confirm") {
    const { backup } = state;
    return (
      <div
        role="alertdialog"
        aria-labelledby="restore-title"
        aria-describedby="restore-text"
        class="rounded-2xl bg-amber-soft p-4"
      >
        <p id="restore-title" class="font-medium text-text">
          Replace everything in this browser?
        </p>
        <p id="restore-text" class="mt-1 text-sm text-text">
          {summary(backup)} Your cards, reviews, recordings and settings in this browser are
          replaced by the backup. This cannot be undone.
        </p>
        <div class="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              void run("Restoring…", async () => {
                await restoreBackup(backup);
                onRestored();
                return { step: "idle", message: "Your data was restored from the backup." };
              })
            }
            class="min-h-11 rounded-xl bg-amber px-4 font-medium text-surface"
          >
            Replace my data
          </button>
          <button type="button" onClick={() => setState({ step: "idle" })} class={BUTTON}>
            Cancel
          </button>
        </div>
      </div>
    );
  }

  const busy = state.step === "busy";
  return (
    <div>
      <p class="text-sm text-muted">
        Export saves all your data (cards, reviews and recordings) to one file. Import replaces the
        data in this browser with a backup file, for example on a new phone.
      </p>
      <div class="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={onExport} disabled={busy} class={BUTTON}>
          Export backup
        </button>
        <label class={BUTTON + (busy ? " pointer-events-none opacity-60" : "")}>
          Import backup
          <input
            type="file"
            accept="application/json,.json"
            onChange={onFile}
            disabled={busy}
            class="sr-only"
          />
        </label>
      </div>
      <p aria-live="polite" class="mt-3 text-sm text-muted">
        {state.message}
      </p>
      {state.step === "idle" && state.error && (
        <p role="alert" class="mt-1 text-sm text-amber">
          {state.error}
        </p>
      )}
    </div>
  );
}

function summary({ exported, tables }: Backup): string {
  const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
  const date = exported.toLocaleDateString("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return (
    `This backup is from ${date}: ${count(tables.cards.length, "card", "cards")}, ` +
    `${count(tables.reviews.length, "review", "reviews")} and ` +
    `${count(tables.recordings.length, "recording", "recordings")}.`
  );
}
