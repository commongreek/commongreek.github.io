import { Fragment } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { coverageLabel, formatRef, idOf, refOf } from "../../lib/passages";
import { Placeholder } from "../../lib/ui/Screen";
import type { Token } from "../../types/data";
import { CoveragePill } from "./PickerView";
import { coverageOf, data, markRead, readIds, statusOf } from "./readState";
import { useBook, versesOf } from "./usePassageText";
import { WordPanel } from "./WordPanel";

export interface Selected {
  token: Token;
  chapter: number;
  verse: number;
  /** Position in the passage, to highlight the right word when a word repeats. */
  key: string;
}

/** One passage: Greek text with verse numbers, unknown words underlined, tap a word for details. */
export function ReaderView({ id }: { id: string }) {
  const d = data.value;
  const entry = d?.byId.get(id);
  const book = useBook(entry);
  const [selected, setSelected] = useState<Selected | undefined>(undefined);
  const [finished, setFinished] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [id]);

  if (!d) return null;
  if (!entry)
    return (
      <Placeholder>
        This passage was not found.{" "}
        <a href="#/read" class="text-accent underline">
          Choose a passage
        </a>
      </Placeholder>
    );

  const name = d.bookNames.get(entry[0]) ?? entry[0];
  const cov = coverageOf(entry);
  const index = d.passages.indexOf(entry);
  const prev = d.passages[index - 1];
  const next = d.passages[index + 1];
  const prevEntry = prev && prev[0] === entry[0] ? prev : undefined;
  const nextEntry = next && next[0] === entry[0] ? next : undefined;

  return (
    <div class="md:grid md:grid-cols-[minmax(0,1fr)_320px] md:items-start md:gap-10">
      <article
        aria-labelledby="passage-title"
        // On mobile the word panel covers the lower part of the screen: leave room to scroll.
        class={selected ? "pb-[60dvh] md:pb-0" : ""}
      >
        <h2
          id="passage-title"
          ref={headingRef}
          tabIndex={-1}
          class="text-xl font-semibold outline-none"
        >
          {formatRef(refOf(entry), name)}
        </h2>
        <p class="mt-2">
          <CoveragePill share={cov.share} label={coverageLabel(cov)} />
          {readIds.value.has(id) && <span class="ml-3 text-sm text-muted">Read before</span>}
        </p>

        {!book ? (
          <p class="mt-6 text-muted">Loading the text…</p>
        ) : (
          <div lang="grc" class="mt-6 font-greek text-2xl leading-[2.4]">
            {versesOf(book, entry).map(([chapter, verse, tokens], vi) => (
              <Fragment key={`${chapter}:${verse}`}>
                <sup class="mr-1 font-sans text-xs text-muted">
                  {vi === 0 || verse === 1 ? `${chapter}:${verse}` : verse}
                </sup>
                {tokens.map((token, ti) => {
                  const key = `${vi}.${ti}`;
                  const lemma = book.lemmas[token[2]]?.[0] ?? "";
                  const unknown = statusOf(lemma) !== "known";
                  const isSelected = selected?.key === key;
                  return (
                    <Fragment key={key}>
                      <button
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() =>
                          setSelected(isSelected ? undefined : { token, chapter, verse, key })
                        }
                        class={
                          "rounded px-0.5 " +
                          (isSelected ? "bg-accent-soft " : "hover:bg-accent-soft ") +
                          (unknown
                            ? "underline decoration-amber decoration-dotted decoration-2 underline-offset-[6px]"
                            : "")
                        }
                      >
                        {token[0]}
                      </button>{" "}
                    </Fragment>
                  );
                })}
              </Fragment>
            ))}
          </div>
        )}

        <div class="mt-8 border-t border-border pt-6">
          {finished ? (
            <p aria-live="polite">
              Marked as read.{" "}
              <a href="#/today" class="font-medium text-accent underline underline-offset-2">
                Back to Today
              </a>{" "}
              or{" "}
              <a href="#/read" class="font-medium text-accent underline underline-offset-2">
                choose another passage
              </a>
            </p>
          ) : (
            <button
              type="button"
              onClick={() => void markRead(id).then(() => setFinished(true))}
              class="min-h-12 w-full rounded-xl bg-accent px-5 font-medium text-on-accent md:w-auto"
            >
              I've read it
            </button>
          )}
          <nav aria-label="Passages" class="mt-6 flex justify-between gap-4 text-sm">
            {prevEntry ? (
              <a
                href={`#/read/${idOf(prevEntry)}`}
                class="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                ← {formatRef(refOf(prevEntry), name)}
              </a>
            ) : (
              <span />
            )}
            {nextEntry && (
              <a
                href={`#/read/${idOf(nextEntry)}`}
                class="inline-flex min-h-11 items-center text-muted hover:text-text"
              >
                {formatRef(refOf(nextEntry), name)} →
              </a>
            )}
          </nav>
        </div>
      </article>

      {book && selected && (
        <WordPanel book={book} selected={selected} onClose={() => setSelected(undefined)} />
      )}
      {!selected && (
        <aside class="hidden rounded-3xl border border-border bg-surface p-6 text-sm text-muted md:sticky md:top-24 md:block">
          Tap a word to see its meaning and grammar. Words with an orange dotted line are ones you
          don't know yet.
        </aside>
      )}
    </div>
  );
}
