import { useEffect } from "preact/hooks";
import { formatInterval } from "../../lib/srs";
import { ReviewCard } from "./ReviewCard";
import { session, startSession } from "./session";

/** The review session. Loaded only when the Vocab screen opens: it brings in ts-fsrs. */
export function VocabBody() {
  useEffect(() => {
    void startSession();
  }, []);

  const s = session.value;
  switch (s.status) {
    case "loading":
      return <Panel>Loading your cards…</Panel>;
    case "error":
      return (
        <Panel>
          <p role="alert">{s.message}</p>
          <button
            type="button"
            onClick={() => void startSession()}
            class="mt-4 min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
          >
            Try again
          </button>
        </Panel>
      );
    case "done":
      return (
        <Panel>
          <p class="text-lg font-medium text-text">All done for now.</p>
          <p class="mt-1">
            {s.reviewed === 0
              ? "No cards are due."
              : `You reviewed ${s.reviewed} ${s.reviewed === 1 ? "card" : "cards"}.`}
            {s.nextDue && ` The next card is due in ${formatInterval(new Date(), s.nextDue)}.`}
          </p>
          <a
            href="#/today"
            class="mt-4 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-medium text-on-accent"
          >
            Back to Today
          </a>
        </Panel>
      );
    case "review":
      return <ReviewCard state={s} />;
  }
}

function Panel({ children }: { children: preact.ComponentChildren }) {
  return (
    <div aria-live="polite" class="rounded-3xl border border-border bg-surface p-6 text-muted">
      {children}
    </div>
  );
}
