import { useEffect, useState } from "preact/hooks";
import { localDate } from "../../lib/ids";
import { formatRef, refOf, suggest } from "../../lib/passages";
import {
  doneCount,
  nextBenchmark,
  progressLabel,
  STEPS,
  stepStates,
  streak,
  weekOf,
  type StepState,
} from "../../lib/routine";
import { markStepDone } from "../../lib/routineDb";
import { Placeholder } from "../../lib/ui/Screen";
import type { PassageEntry } from "../../types/data";
import type { RoutineStep } from "../../types/store";
import { Suggestion } from "../read/PickerView";
import {
  coverageOf,
  data,
  days,
  loadError,
  loadReadData,
  refreshUserData,
} from "../read/readState";
import { GrammarStep } from "./GrammarStep";
import { RetellStep } from "./RetellStep";
import { loadSpoken, spoken, todaysQueue } from "../speak/spokenState";
import { vocabSummary } from "./vocabCount";

/** Loaded only when Today opens. */
export function TodayBody() {
  const [vocab, setVocab] = useState("");
  const [open, setOpen] = useState<RoutineStep | undefined>(undefined);

  useEffect(() => {
    void loadReadData();
    void loadSpoken();
    void vocabSummary().then(setVocab, (e: unknown) => console.error(e));
  }, []);

  if (loadError.value)
    return (
      <Placeholder>
        <p role="alert">Today could not be loaded.</p>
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
  if (!d) return <Placeholder>Loading…</Placeholder>;

  const today = localDate();
  const day = days.value.find((x) => x.date === today);
  const states = stepStates(day);
  const s = suggest({
    passages: d.passages,
    order: d.order,
    days: days.value,
    today,
    coverageOf: (e) => coverageOf(e).share,
  });
  const name = (e: PassageEntry) => formatRef(refOf(e), d.bookNames.get(e[0]) ?? e[0]);
  const next = d.byId.get(s.next);
  const reread = s.reread ? d.byId.get(s.reread) : undefined;
  // Today's passage, for Retell and Grammar point: the last one read today, else the next one.
  const readToday = day?.passagesRead.at(-1);
  const todays = (readToday && d.byId.get(readToday)) || next;

  const finish = async (step: RoutineStep) => {
    await markStepDone(step);
    await refreshUserData();
    setOpen(undefined);
  };

  // Read spoken.value so the line updates once the spoken passages have loaded.
  const speakItems = spoken.value && todaysQueue();
  const due = speakItems.filter((q) => q.kind === "due").length;
  const fresh = speakItems.find((q) => q.kind === "new");
  const freshEntry = fresh && d.byId.get(fresh.id);
  const detail: Record<RoutineStep, string> = {
    vocab: vocab,
    speak: [
      due > 0 && `${due} due`,
      freshEntry && `${due > 0 ? "then" : "New:"} ${name(freshEntry)}`,
    ]
      .filter(Boolean)
      .join(", "),
    read: [reread && `Re-read ${name(reread)}`, next && `${reread ? "then" : "Read"} ${name(next)}`]
      .filter(Boolean)
      .join(", "),
    retell: todays ? `Tell ${name(todays)} in your own Greek` : "",
    grammar: "One form from today's passage",
  };
  const href: Partial<Record<RoutineStep, string>> = {
    vocab: "#/vocab",
    speak: "#/speak",
    read: "#/read",
  };
  const done = doneCount(day);
  const days7 = weekOf(today);
  const benchmark = nextBenchmark(today);

  return (
    <div class="md:grid md:grid-cols-[minmax(0,1fr)_320px] md:items-start md:gap-10">
      <div>
        <div class="flex flex-wrap items-center justify-between gap-3">
          <p class="font-medium">{progressLabel(day)}</p>
          <StreakPill count={streak(days.value, today)} />
        </div>
        <div
          role="progressbar"
          aria-label="Today's steps"
          aria-valuemin={0}
          aria-valuemax={STEPS.length}
          aria-valuenow={done}
          class="mt-3 h-2 overflow-hidden rounded-full bg-border"
        >
          <div
            class="h-full rounded-full bg-accent"
            style={{ width: `${(done / STEPS.length) * 100}%` }}
          />
        </div>

        <ol class="mt-6 space-y-3">
          {STEPS.map((step) => {
            const state = states.get(step.id) ?? "todo";
            const link = href[step.id];
            const isOpen = open === step.id;
            const start = link ? (
              <a href={link} class={startClass(state)}>
                Start
              </a>
            ) : (
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? undefined : step.id)}
                class={startClass(state)}
              >
                {isOpen ? "Close" : "Start"}
              </button>
            );
            return (
              <li
                key={step.id}
                class={
                  "rounded-3xl border bg-surface p-5 " +
                  (state === "next" ? "border-accent" : "border-border")
                }
              >
                <div class="flex items-center gap-4">
                  <StateIcon state={state} />
                  <div class="min-w-0 flex-1">
                    <p class="font-semibold">
                      {step.name} <span class="font-normal text-muted">· {step.minutes} min</span>
                    </p>
                    {state !== "done" && detail[step.id] && (
                      <p class="mt-0.5 text-sm text-muted">{detail[step.id]}</p>
                    )}
                  </div>
                  {state === "done" ? (
                    <span class="text-sm font-medium text-accent">Done</span>
                  ) : (
                    start
                  )}
                </div>
                {isOpen && step.id === "retell" && (
                  <RetellStep
                    passage={todays}
                    name={todays ? name(todays) : ""}
                    onDone={() => void finish("retell")}
                  />
                )}
                {isOpen && step.id === "grammar" && (
                  <GrammarStep passage={todays} onDone={() => void finish("grammar")} />
                )}
              </li>
            );
          })}
        </ol>
      </div>

      <div class="mt-6 space-y-4 md:mt-0">
        {next && <Suggestion label="Next passage" entry={next} />}
        <section class="hidden rounded-3xl border border-border bg-surface p-6 md:block">
          <h2 class="text-lg font-semibold">This week</h2>
          <ol class="mt-4 grid grid-cols-7 gap-1 text-center text-xs text-muted">
            {days7.map((date) => {
              const count = doneCount(days.value.find((x) => x.date === date));
              const label = new Date(`${date}T12:00`).toLocaleDateString("en", {
                weekday: "narrow",
              });
              return (
                <li key={date} aria-label={`${date}: ${count} of ${STEPS.length} steps`}>
                  <span aria-hidden="true">{label}</span>
                  <span
                    aria-hidden="true"
                    class={
                      "mx-auto mt-1 flex size-8 items-center justify-center rounded-full text-xs font-medium " +
                      (count === STEPS.length
                        ? "bg-accent text-on-accent"
                        : count > 0
                          ? "bg-accent-soft text-accent"
                          : "border border-border") +
                      (date === today
                        ? " ring-2 ring-accent ring-offset-2 ring-offset-surface"
                        : "")
                    }
                  >
                    {count || ""}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
        <section class="hidden rounded-3xl border border-border bg-surface p-6 md:block">
          <h2 class="text-lg font-semibold">Monthly benchmark</h2>
          <p class="mt-2 text-sm text-muted">
            {benchmark === today ? "Today" : `On ${formatDate(benchmark)}`}: read John 1:1–5 aloud
            and record it, to compare with your first month.
          </p>
          <a
            href="#/read/John.1.1-1.5"
            class="mt-3 inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-2"
          >
            Open John 1:1–5
          </a>
        </section>
      </div>
    </div>
  );
}

function formatDate(date: string): string {
  return new Date(`${date}T12:00`).toLocaleDateString("en", { day: "numeric", month: "long" });
}

function startClass(state: StepState): string {
  return (
    "inline-flex min-h-11 shrink-0 items-center rounded-xl px-4 font-medium " +
    (state === "next"
      ? "bg-accent text-on-accent"
      : "border border-border bg-surface text-text hover:bg-accent-soft")
  );
}

function StreakPill({ count }: { count: number }) {
  return (
    <span class="inline-flex rounded-full bg-amber-soft px-3 py-1 text-sm font-medium text-amber">
      {count === 0 ? "No streak yet" : `${count}-day streak`}
    </span>
  );
}

function StateIcon({ state }: { state: StepState }) {
  const label = { done: "Done", next: "Next", todo: "To do" }[state];
  if (state === "done")
    return (
      <span
        role="img"
        aria-label={label}
        class="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-on-accent"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12l5 5L20 7" />
        </svg>
      </span>
    );
  return (
    <span
      role="img"
      aria-label={label}
      class={
        "size-8 shrink-0 rounded-full border-2 " +
        (state === "next" ? "border-accent bg-accent-soft" : "border-border")
      }
    />
  );
}
