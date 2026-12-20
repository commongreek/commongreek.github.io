import { useState } from "preact/hooks";
import { localDate } from "../../lib/ids";
import {
  coverageLabel,
  formatRef,
  idOf,
  refOf,
  suggest,
  TARGET_COVERAGE,
} from "../../lib/passages";
import type { BookId, PassageEntry } from "../../types/data";
import { coverageOf, data, days, readIds } from "./readState";
import { firstWords, useBook } from "./usePassageText";

const href = (id: string) => `#/read/${id}`;

/** Today's suggestions (re-read, next, easier) and a list of all passages by book. */
export function PickerView() {
  const d = data.value;
  if (!d) return null;
  const s = suggest({
    passages: d.passages,
    order: d.order,
    days: days.value,
    today: localDate(),
    coverageOf: (e) => coverageOf(e).share,
  });
  const next = d.byId.get(s.next);
  const reread = s.reread ? d.byId.get(s.reread) : undefined;
  const easier = s.easier && d.byId.get(s.easier.id);

  return (
    <div class="space-y-4">
      {reread && (
        <Suggestion
          label="Re-read yesterday's passage"
          entry={reread}
          note="Read it once, quickly."
        />
      )}
      {next && (
        <Suggestion
          label="Next passage"
          entry={next}
          primary={!reread}
          note={
            coverageOf(next).share < TARGET_COVERAGE
              ? "You know less than 95% of its words, so it may be hard going."
              : undefined
          }
        />
      )}
      {easier && s.easier && (
        <Suggestion
          label={s.easier.reachesTarget ? "Easier passage" : "Closest to 95%"}
          entry={easier}
          note={
            s.easier.reachesTarget
              ? "You know at least 95% of its words."
              : "No passage is at 95% yet. Keep learning words; this one is the closest."
          }
        />
      )}
      <AllPassages initialBook={next?.[0] ?? d.order[0] ?? "John"} />
    </div>
  );
}

export function Suggestion(props: {
  label: string;
  entry: PassageEntry;
  note?: string | undefined;
  primary?: boolean;
}) {
  const d = data.value;
  const book = useBook(props.entry);
  if (!d) return null;
  const ref = formatRef(refOf(props.entry), d.bookNames.get(props.entry[0]) ?? props.entry[0]);
  const cov = coverageOf(props.entry);
  return (
    <section class="rounded-3xl border border-border bg-surface p-6">
      <h2 class="text-sm font-medium text-muted">{props.label}</h2>
      <p class="mt-1 text-xl font-semibold">{ref}</p>
      <p class="mt-2">
        <CoveragePill share={cov.share} label={coverageLabel(cov)} />
      </p>
      <p lang="grc" class="mt-3 min-h-7 font-greek text-lg text-muted">
        {book ? firstWords(book, props.entry) : ""}
      </p>
      {props.note && <p class="mt-2 text-sm text-muted">{props.note}</p>}
      <a
        href={href(idOf(props.entry))}
        class={
          "mt-4 inline-flex min-h-11 items-center rounded-xl px-5 font-medium " +
          (props.primary
            ? "bg-accent text-on-accent"
            : "border border-border bg-surface text-text hover:bg-accent-soft")
        }
      >
        Read
      </a>
    </section>
  );
}

export function CoveragePill({ share, label }: { share: number; label: string }) {
  return (
    <span
      class={
        "inline-flex rounded-full px-3 py-1 text-sm font-medium " +
        (share >= TARGET_COVERAGE ? "bg-accent-soft text-accent" : "bg-amber-soft text-amber")
      }
    >
      {label}
    </span>
  );
}

function AllPassages({ initialBook }: { initialBook: BookId }) {
  const d = data.value;
  const [book, setBook] = useState<BookId>(initialBook);
  if (!d) return null;
  const list = d.passages.filter((p) => p[0] === book);
  const read = readIds.value;
  return (
    <section class="rounded-3xl border border-border bg-surface p-6">
      <h2 class="text-lg font-semibold">All passages</h2>
      <label for="book" class="mt-4 block text-sm text-muted">
        Book
      </label>
      <div class="relative mt-1 inline-block">
        <select
          id="book"
          value={book}
          onChange={(e) => setBook(e.currentTarget.value as BookId)}
          class="min-h-11 appearance-none rounded-xl border border-border bg-surface pr-11 pl-4 text-text"
        >
          {d.order.map((b) => (
            <option key={b} value={b}>
              {d.bookNames.get(b) ?? b}
            </option>
          ))}
        </select>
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
      <ul class="mt-4 divide-y divide-border">
        {list.map((p) => {
          const id = idOf(p);
          const cov = coverageOf(p);
          const ref = formatRef(refOf(p), d.bookNames.get(p[0]) ?? p[0]);
          return (
            <li key={id}>
              <a
                href={href(id)}
                class="flex min-h-11 items-center justify-between gap-3 py-2 hover:text-accent"
              >
                <span class="font-medium">{ref}</span>
                <span class="flex items-center gap-2 text-sm text-muted">
                  {read.has(id) && <span class="text-accent">Read</span>}
                  <span>{coverageLabel(cov)}</span>
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
