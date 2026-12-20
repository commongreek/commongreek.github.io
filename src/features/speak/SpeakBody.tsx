import { useEffect, useRef, useState } from "preact/hooks";
import { formatRef, idOf, refOf } from "../../lib/passages";
import type { QueueItem } from "../../lib/speakQueue";
import { routeParam } from "../../lib/router";
import { Placeholder } from "../../lib/ui/Screen";
import type { PassageEntry } from "../../types/data";
import type { Recording } from "../../types/store";
import { data, loadError, loadReadData } from "../read/readState";
import { useBook } from "../read/usePassageText";
import { SpeakText } from "./SpeakText";
import { agoLabel, lastTake, loadSpoken, spoken, todaysQueue } from "./spokenState";
import { Player, TakePanel } from "./TakePanel";

/** Loaded only when Speak along opens. */
export function SpeakBody() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    void Promise.all([loadReadData(), loadSpoken()]).then(() => setReady(true));
  }, []);

  if (loadError.value)
    return (
      <Placeholder>
        <p role="alert">Speak along could not be loaded.</p>
        <button
          type="button"
          onClick={() => void loadReadData()}
          class="mt-4 min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
        >
          Try again
        </button>
      </Placeholder>
    );
  const d = data.value;
  if (!d || !ready) return <Placeholder>Loading…</Placeholder>;

  return <SpeakSession />;
}

function SpeakSession() {
  const d = data.value;
  // Fixed when the screen opens, so a rated passage stays in the list, marked done.
  const [queue] = useState(todaysQueue);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [sounds, setSounds] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // A passage named in the address (#/speak/John.1.1-1.5), else the first in the queue.
  const param = routeParam.value;
  const current = param && d?.byId.has(param) ? param : queue[0]?.id;
  const entry = current ? d?.byId.get(current) : undefined;

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [current]);

  if (!d) return null;
  const name = (e: PassageEntry) => formatRef(refOf(e), d.bookNames.get(e[0]) ?? e[0]);

  if (!entry || !current)
    return (
      <Placeholder>
        <p>Nothing is due today, and today's new passage is done.</p>
        <a
          href="#/today"
          class="mt-4 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-medium text-on-accent"
        >
          Back to Today
        </a>
      </Placeholder>
    );

  const passage = spoken.value.get(current);
  const position = queue.findIndex((q) => q.id === current);
  const item = queue[position];
  const nextItem = queue.find((q) => q.id !== current && !doneIds.has(q.id));
  const nextEntry = nextItem ? d.byId.get(nextItem.id) : undefined;
  const isDone = doneIds.has(current);

  return (
    <div class="md:grid md:grid-cols-[minmax(0,1fr)_320px] md:items-start md:gap-x-10 md:gap-y-4">
      <article aria-labelledby="speak-title" class="md:row-span-2">
        <p class="text-sm text-muted">
          <QueueLine
            item={item}
            position={position}
            total={queue.length}
            lastSpoken={passage?.lastReviewAt ?? undefined}
          />
        </p>
        <h2
          id="speak-title"
          ref={headingRef}
          tabIndex={-1}
          class="mt-1 text-xl font-semibold outline-none"
        >
          {name(entry)}
        </h2>
        <label class="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            checked={sounds}
            onChange={(e) => setSounds(e.currentTarget.checked)}
            class="size-5 accent-accent"
          />
          Show how to say each word
        </label>
        <PassageBody entry={entry} sounds={sounds} />
      </article>

      {/* On a phone the take panel stays at the bottom of the screen, above the tab bar,
          so Record and Stop are in reach while you read. Its parent is the whole page, so
          it can stick. */}
      <div class="sticky bottom-[calc(3.5rem+1px+env(safe-area-inset-bottom)+0.5rem)] z-10 mt-6 md:static md:col-start-2 md:row-start-1 md:mt-0">
        <TakePanel
          id={current}
          passageRef={refOf(entry)}
          passage={passage}
          onSaved={() => setDoneIds(new Set(doneIds).add(current))}
        />
      </div>
      <div class="mt-4 space-y-4 md:col-start-2 md:row-start-2 md:mt-0">
        {isDone &&
          (nextEntry && nextItem ? (
            <a
              href={`#/speak/${nextItem.id}`}
              class="flex min-h-12 items-center justify-center rounded-xl bg-accent px-5 font-medium text-on-accent"
            >
              Next: {name(nextEntry)}
            </a>
          ) : (
            <div class="rounded-3xl border border-border bg-surface p-5">
              <p class="font-medium">That's all for today.</p>
              <a
                href="#/today"
                class="mt-3 inline-flex min-h-11 items-center rounded-xl bg-accent px-5 font-medium text-on-accent"
              >
                Back to Today
              </a>
            </div>
          ))}
        <LastTake id={current} key={`${current}:${isDone ? 1 : 0}`} />
        {queue.length > 1 && (
          <nav
            aria-label="Today's passages"
            class="rounded-3xl border border-border bg-surface p-5"
          >
            <h3 class="font-semibold">Today</h3>
            <ol class="mt-2 space-y-1 text-sm">
              {queue.map((q) => {
                const e = d.byId.get(q.id);
                if (!e) return null;
                return (
                  <li key={q.id} class="flex min-h-11 items-center justify-between gap-3">
                    <a
                      href={`#/speak/${q.id}`}
                      aria-current={q.id === current ? "true" : undefined}
                      class={
                        q.id === current
                          ? "font-medium text-accent"
                          : "underline underline-offset-2"
                      }
                    >
                      {name(e)}
                    </a>
                    <span class="text-muted">
                      {doneIds.has(q.id) ? "Done" : q.kind === "due" ? "Due" : "New"}
                    </span>
                  </li>
                );
              })}
            </ol>
          </nav>
        )}
      </div>
    </div>
  );
}

function QueueLine(props: {
  item: QueueItem | undefined;
  position: number;
  total: number;
  lastSpoken: Date | undefined;
}) {
  const { item, lastSpoken } = props;
  const last = lastSpoken ? `last spoken ${agoLabel(lastSpoken)}` : "not spoken yet";
  if (!item) return <>Practice · {last}</>;
  const kind = item.kind === "due" ? "Due" : "New";
  const of = props.total > 1 ? ` ${props.position + 1} of ${props.total}` : "";
  return (
    <>
      {kind}
      {of} · {last}
    </>
  );
}

function PassageBody({ entry, sounds }: { entry: PassageEntry; sounds: boolean }) {
  const book = useBook(entry);
  if (!book) return <p class="mt-6 text-muted">Loading the text…</p>;
  return (
    <div class="mt-4">
      <SpeakText book={book} entry={entry} sounds={sounds} />
      <a
        href={`#/read/${idOf(entry)}`}
        class="mt-4 inline-flex min-h-11 items-center text-sm text-muted underline underline-offset-2 hover:text-text"
      >
        Open in Read, to look up a word
      </a>
    </div>
  );
}

/** Your last take of this passage, to hear the difference. */
function LastTake({ id }: { id: string }) {
  const [take, setTake] = useState<Recording | undefined>(undefined);
  useEffect(() => {
    void lastTake(id).then(setTake);
  }, [id]);
  if (!take) return null;
  return (
    <section aria-label="Your last take" class="rounded-3xl border border-border bg-surface p-5">
      <p class="mb-3 text-sm text-muted">
        Your last take, {agoLabel(take.created)} ({duration(take)})
      </p>
      <Player take={take} label="Play last take" />
    </section>
  );
}

function duration(take: Recording): string {
  const s = Math.round(take.durationMs / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
