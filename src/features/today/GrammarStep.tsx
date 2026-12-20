import { useState } from "preact/hooks";
import { grammarPoint, type FormAt } from "../../lib/grammarPoint";
import { localDate } from "../../lib/ids";
import { formatRef, idOf } from "../../lib/passages";
import { describeMorph } from "../../lib/parsing";
import { TermText } from "../../lib/ui/TermText";
import type { BookFile, PassageEntry } from "../../types/data";
import { data } from "../read/readState";
import { useBook } from "../read/usePassageText";

/** Grammar point: parse one form from today's passage, then see two more examples. */
export function GrammarStep(props: { passage: PassageEntry | undefined; onDone: () => void }) {
  const book = useBook(props.passage);
  const [shown, setShown] = useState(false);
  if (!props.passage) return <p class="mt-4 text-sm text-muted">Read a passage first.</p>;
  if (!book) return <p class="mt-4 text-sm text-muted">Loading…</p>;
  const point = grammarPoint(book, props.passage, localDate());
  if (!point)
    return (
      <div class="mt-4 border-t border-border pt-4 text-sm">
        <p>Today's passage has no verbs. Pick any word in it and parse it.</p>
        <DoneButton onDone={props.onDone} />
      </div>
    );
  const lemma = book.lemmas[point.form.token[2]];

  return (
    <div class="mt-4 border-t border-border pt-4 text-sm">
      <p>Parse the highlighted word: say its tense, voice, mood and person. Then check.</p>
      <VerseLine book={book} at={point.form} />
      {!shown ? (
        <button
          type="button"
          onClick={() => setShown(true)}
          class="mt-3 min-h-11 rounded-xl border border-border px-4 font-medium hover:bg-accent-soft"
        >
          Check
        </button>
      ) : (
        <div class="mt-3 text-muted">
          <TermText id="grammar-point" parts={describeMorph(point.form.token[3])} />
          {lemma && (
            <p class="mt-1">
              From{" "}
              <span lang="grc" class="font-greek text-text">
                {lemma[0]}
              </span>
              : {lemma[1]}
            </p>
          )}
          {point.examples.length > 0 && (
            <>
              <p class="mt-4 text-text">The same form elsewhere in {book.name}:</p>
              {point.examples.map((ex) => (
                <VerseLine key={`${ex.chapter}:${ex.verse}`} book={book} at={ex} />
              ))}
            </>
          )}
        </div>
      )}
      <DoneButton onDone={props.onDone} />
    </div>
  );
}

function DoneButton({ onDone }: { onDone: () => void }) {
  return (
    <button
      type="button"
      onClick={onDone}
      class="mt-4 block min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
    >
      Done
    </button>
  );
}

/** One verse with a word highlighted, and a link to its passage. */
function VerseLine({ book, at }: { book: BookFile; at: FormAt }) {
  const d = data.value;
  const verse = book.verses.find(([c, v]) => c === at.chapter && v === at.verse);
  const key = (c: number, v: number) => c * 1000 + v;
  const passage = d?.passages.find(
    (p) =>
      p[0] === book.id &&
      key(at.chapter, at.verse) >= key(p[1], p[2]) &&
      key(at.chapter, at.verse) <= key(p[3], p[4]),
  );
  const ref = formatRef(
    { book: book.id, start: [at.chapter, at.verse], end: [at.chapter, at.verse] },
    book.name,
  );
  return (
    <figure class="mt-3">
      <blockquote lang="grc" class="font-greek text-lg leading-relaxed text-text">
        {verse?.[2].map((t, i) => (
          <span key={i}>
            {i === at.index ? (
              <mark class="rounded bg-accent-soft px-0.5 text-text">{t[0]}</mark>
            ) : (
              t[0]
            )}{" "}
          </span>
        ))}
      </blockquote>
      <figcaption class="text-muted">
        {passage ? (
          <a
            href={`#/read/${idOf(passage)}`}
            class="inline-flex min-h-11 items-center underline underline-offset-2 hover:text-text"
          >
            {ref}
          </a>
        ) : (
          ref
        )}
      </figcaption>
    </figure>
  );
}
