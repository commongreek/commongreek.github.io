import { useEffect, useRef } from "preact/hooks";
import { Fragment } from "preact";
import { pronounce, RESPELL_KEY } from "../../lib/koine";
import { GRADES, type GradeValue } from "../../lib/srs";
import { frequencyLine, grammarLine, headwordLines, splitExample } from "./cardText";
import { LETTER_NOTES } from "./letters";
import { answer, example, reveal, type SessionState } from "./session";

type Review = Extract<SessionState, { status: "review" }>;

/** One card: the front, "Show meaning", then the back and the four answer buttons. */
export function ReviewCard({ state }: { state: Review }) {
  const { card, content, side, done, left, labels } = state;
  const showRef = useRef<HTMLButtonElement>(null);
  const backRef = useRef<HTMLDivElement>(null);

  // Keep keyboard focus on the card: the Show button on a new card, the back once shown.
  useEffect(() => {
    if (side === "front") showRef.current?.focus({ preventScroll: true });
    else backRef.current?.focus({ preventScroll: true });
  }, [card.id, side, left]);

  // Keyboard: Space shows the back; 1–4 answer.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return;
      const grade = GRADES[Number(e.key) - 1];
      if (side === "back" && grade) {
        e.preventDefault();
        void answer(grade.grade);
      } else if (side === "front" && e.key === " " && e.target === document.body) {
        e.preventDefault();
        reveal();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [side]);

  const total = done + left;
  return (
    <div>
      <div class="mb-3 flex items-center gap-3 text-sm text-muted">
        <p>
          {done} done · {left} to go
        </p>
        <div aria-hidden="true" class="h-1.5 flex-1 overflow-hidden rounded-full bg-border">
          <div
            class="h-full rounded-full bg-accent"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>

      <article class="rounded-3xl border border-border bg-surface p-6 md:p-8">
        {content.kind === "lemma" ? (
          <div class="text-center">
            <Headword text={content.entry[2]} />
            <p class="mt-3 text-sm text-muted">{frequencyLine(content.entry[3])}</p>
          </div>
        ) : (
          <div class="text-center">
            <p class="text-sm text-muted">Letter</p>
            <p lang="grc" class="mt-1 font-greek text-6xl">
              {content.letter.shown}
            </p>
            {content.letter.name && (
              <p lang="grc" class="mt-2 font-greek text-lg text-muted">
                {content.letter.name}
              </p>
            )}
          </div>
        )}

        {side === "front" ? (
          <button
            ref={showRef}
            type="button"
            onClick={reveal}
            class="mt-8 min-h-12 w-full rounded-xl bg-accent font-medium text-on-accent"
          >
            {content.kind === "lemma" ? "Show meaning" : "Show sound"}
          </button>
        ) : (
          <div
            ref={backRef}
            tabIndex={-1}
            aria-live="polite"
            class="mt-6 border-t border-border pt-6 outline-none"
          >
            {content.kind === "lemma" ? <LemmaBack entry={content.entry} /> : <LetterBack />}
          </div>
        )}
      </article>

      {side === "back" && (
        <div
          role="group"
          aria-label="How well did you know it?"
          class="mt-4 grid grid-cols-4 gap-2"
        >
          {GRADES.map(({ grade, label }) => (
            <GradeButton key={grade} grade={grade} label={label} interval={labels.get(grade)} />
          ))}
        </div>
      )}
    </div>
  );

  function LetterBack() {
    if (content.kind !== "letter") return null;
    return (
      <div>
        <p class="text-lg">{content.letter.hint}</p>
        <p class="mt-1 text-sm text-muted">Sound: [{content.letter.ipa}]</p>
        <details class="mt-4 text-sm text-muted">
          <summary class="cursor-pointer py-3">Rules for all letters</summary>
          <ul class="list-disc space-y-1 pl-5">
            {LETTER_NOTES.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </details>
      </div>
    );
  }
}

function LemmaBack({ entry }: { entry: Extract<Review["content"], { kind: "lemma" }>["entry"] }) {
  const ex = example.value;
  const say = pronounce(entry[0]);
  return (
    <div>
      <p class="mb-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <span class="text-sm text-muted">Say it</span>
        <span class="text-lg font-medium tracking-wide">{say.respelling}</span>
        <span class="text-sm text-muted">[{say.ipa}]</span>
      </p>
      <details class="-mt-3 mb-4 text-sm text-muted">
        <summary class="cursor-pointer py-3">How to read this</summary>
        <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
          {RESPELL_KEY.map(([spelling, sound]) => (
            <Fragment key={spelling}>
              <dt class="font-medium text-text">{spelling}</dt>
              <dd>{sound}</dd>
            </Fragment>
          ))}
        </dl>
      </details>
      <p class="text-lg">{entry[1]}</p>
      <p class="mt-1 text-sm text-muted">{grammarLine(entry)}</p>
      {ex && (
        <figure class="mt-5">
          <blockquote lang="grc" class="font-greek text-xl leading-relaxed">
            <ExampleText text={ex.example[3]} word={ex.example[4]} />
          </blockquote>
          {ex.example[5] && <p class="mt-2 leading-relaxed">{ex.example[5]}</p>}
          <figcaption class="mt-1 text-sm text-muted">{ex.reference}</figcaption>
        </figure>
      )}
    </div>
  );
}

function ExampleText({ text, word }: { text: string; word: number }) {
  const [before, highlighted, after] = splitExample(text, word);
  return (
    <>
      {before}
      <mark class="rounded bg-accent-soft px-0.5 text-text">{highlighted}</mark>
      {after}
    </>
  );
}

function GradeButton(props: { grade: GradeValue; label: string; interval: string | undefined }) {
  const again = props.label === "Again";
  return (
    <button
      type="button"
      onClick={() => void answer(props.grade)}
      class={
        "flex min-h-14 flex-col items-center justify-center rounded-xl border font-medium " +
        (again
          ? "border-amber-soft bg-amber-soft text-amber"
          : props.label === "Good"
            ? "border-accent bg-accent text-on-accent"
            : "border-border bg-surface text-text hover:bg-accent-soft")
      }
    >
      <span>{props.label}</span>
      <span class="text-xs font-normal opacity-90">{props.interval ?? ""}</span>
    </button>
  );
}

/** The dictionary form, one part a line: "λόγος / ου / ὁ"; extra forms smaller below. */
function Headword({ text }: { text: string }) {
  const { main, extra } = headwordLines(text);
  return (
    <div lang="grc" class="font-greek">
      {main.map((part, i) => (
        <p key={i} class={i === 0 ? "text-4xl md:text-5xl" : "mt-1 text-2xl md:text-3xl"}>
          {part}
        </p>
      ))}
      {extra.map((part, i) => (
        <p key={i} class="mt-2 text-lg text-muted">
          {part}
        </p>
      ))}
    </div>
  );
}
