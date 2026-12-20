import { useState } from "preact/hooks";
import { pronounce } from "../../lib/koine";
import { formatRef, idOf } from "../../lib/passages";
import { describeMorph } from "../../lib/parsing";
import { TermText } from "../../lib/ui/TermText";
import type { BookFile, PassageEntry } from "../../types/data";
import { frequencyLine } from "../vocab/cardText";
import { addToDeck, data, statusOf } from "./readState";
import type { Selected } from "./ReaderView";

const MAX_REFS = 6;

/** Details of the tapped word: a bottom sheet on mobile, a side panel on desktop. */
export function WordPanel({
  book,
  selected,
  onClose,
}: {
  book: BookFile;
  selected: Selected;
  onClose: () => void;
}) {
  const d = data.value;
  const [adding, setAdding] = useState(false);
  if (!d) return null;
  const { token } = selected;
  const lemmaIndex = token[2];
  const lemma = book.lemmas[lemmaIndex]?.[0] ?? "";
  const rank = d.rank.get(lemma);
  const entry = rank === undefined ? undefined : d.lexicon.entries[rank];
  const status = statusOf(lemma);
  const say = pronounce(token[1]);

  // Other verses in this book with the same lemma.
  const verses = book.verses.filter(
    ([c, v, tokens]) =>
      !(c === selected.chapter && v === selected.verse) && tokens.some((t) => t[2] === lemmaIndex),
  );
  const inBook = book.verses.reduce(
    (n, [, , tokens]) => n + tokens.filter((t) => t[2] === lemmaIndex).length,
    0,
  );
  const passageOf = (c: number, v: number): PassageEntry | undefined =>
    d.passages.find(
      (p) =>
        p[0] === book.id &&
        c * 1000 + v >= p[1] * 1000 + p[2] &&
        c * 1000 + v <= p[3] * 1000 + p[4],
    );

  return (
    <aside
      aria-label="Word details"
      class="fixed inset-x-0 bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom))] z-20 max-h-[60dvh] overflow-y-auto rounded-t-3xl border border-border bg-surface px-5 pt-4 pb-3 shadow-lg md:p-6 md:sticky md:top-24 md:bottom-auto md:z-auto md:max-h-[calc(100dvh-8rem)] md:rounded-3xl md:shadow-none"
    >
      <div class="flex items-start justify-between gap-4">
        <div>
          <p lang="grc" class="font-greek text-2xl md:text-3xl">
            {token[1]}
          </p>
          <p class="mt-1 text-sm text-muted">
            Say it <span class="font-medium text-text">{say.respelling}</span> [{say.ipa}]
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close word details"
          class="-mt-2 -mr-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted hover:bg-accent-soft hover:text-text"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            aria-hidden="true"
          >
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
      </div>

      <div class="mt-2 text-sm text-muted md:mt-4">
        <TermText id="word-parsing" parts={describeMorph(token[3])} />
      </div>

      {entry && (
        <div class="mt-3 border-t border-border pt-3 md:mt-4 md:pt-4">
          <p class="text-sm text-muted">From</p>
          <p lang="grc" class="font-greek text-xl">
            {entry[2]}
          </p>
          <p class="mt-0.5 text-lg md:mt-1">{entry[1]}</p>
          <p class="mt-1 text-sm text-muted md:mt-2">
            {frequencyLine(entry[3])}. In {book.name}: {inBook === 1 ? "once" : `${inBook} times`}.
          </p>
          {verses.length > 0 && (
            <ul class="mt-1 flex flex-wrap gap-x-4 text-sm md:mt-2">
              {verses.slice(0, MAX_REFS).map(([c, v]) => {
                const p = passageOf(c, v);
                return (
                  <li key={`${c}:${v}`}>
                    {p ? (
                      <a
                        href={`#/read/${idOf(p)}`}
                        class="inline-flex min-h-11 items-center text-accent underline underline-offset-2"
                      >
                        {formatRef({ book: book.id, start: [c, v], end: [c, v] }, book.name)}
                      </a>
                    ) : (
                      `${c}:${v}`
                    )}
                  </li>
                );
              })}
              {verses.length > MAX_REFS && (
                <li class="inline-flex min-h-11 items-center text-muted">
                  and {verses.length - MAX_REFS} more
                </li>
              )}
            </ul>
          )}
        </div>
      )}

      <div class="mt-2 border-t border-border pt-3 md:mt-4 md:pt-4">
        {status === "new" ? (
          <button
            type="button"
            disabled={adding}
            onClick={() => {
              setAdding(true);
              void addToDeck(lemma).finally(() => setAdding(false));
            }}
            class="min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
          >
            Add to Vocabulary
          </button>
        ) : (
          <p class="text-sm text-muted" aria-live="polite">
            {status === "known"
              ? "You know this word."
              : "In your Vocabulary deck: still learning."}
          </p>
        )}
      </div>
    </aside>
  );
}
