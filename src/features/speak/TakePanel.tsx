import { useEffect, useRef, useState } from "preact/hooks";
import {
  RECORDER_MESSAGES,
  RecorderProblem,
  startRecording,
  type ActiveRecording,
  type Take,
} from "../../lib/recorder";
import {
  dueLabel,
  getSpeakScheduler,
  nextDates,
  TAKE_RATINGS,
  type TakeGrade,
} from "../../lib/speakSrs";
import type { Passage, PassageRef } from "../../types/store";
import { saveTake } from "./speakState";

type Phase =
  | { name: "idle" }
  | { name: "starting" }
  | { name: "recording"; rec: ActiveRecording; started: number }
  | { name: "recorded"; take: Take }
  | { name: "saved"; passage: Passage };

/** Record a take, play it back, and rate it. */
export function TakePanel(props: {
  id: string;
  passageRef: PassageRef;
  passage: Passage | undefined;
  onSaved: (passage: Passage) => void;
}) {
  const [phase, setPhase] = useState<Phase>({ name: "idle" });
  const [problem, setProblem] = useState("");
  const [dates, setDates] = useState<Map<TakeGrade, Date>>(new Map());

  // A new passage starts over; leaving the page stops the microphone.
  useEffect(() => {
    setPhase({ name: "idle" });
    setProblem("");
  }, [props.id]);
  useEffect(
    () => () => {
      if (phase.name === "recording") phase.rec.cancel();
    },
    [phase],
  );

  useEffect(() => {
    void getSpeakScheduler().then((s) =>
      setDates(nextDates(s, props.passage, props.passageRef, new Date())),
    );
  }, [props.passage, props.passageRef]);

  const record = async () => {
    setProblem("");
    setPhase({ name: "starting" });
    try {
      const rec = await startRecording();
      setPhase({ name: "recording", rec, started: Date.now() });
    } catch (error) {
      console.error(error);
      setProblem(RECORDER_MESSAGES[error instanceof RecorderProblem ? error.reason : "failed"]);
      setPhase({ name: "idle" });
    }
  };

  const stop = async (rec: ActiveRecording) => {
    try {
      setPhase({ name: "recorded", take: await rec.stop() });
    } catch (error) {
      console.error(error);
      setProblem(RECORDER_MESSAGES.failed);
      setPhase({ name: "idle" });
    }
  };

  const rate = async (take: Take, grade: TakeGrade) => {
    try {
      const passage = await saveTake(props.passageRef, props.id, take, grade);
      setPhase({ name: "saved", passage });
      props.onSaved(passage);
    } catch (error) {
      console.error(error);
      setProblem("The take could not be saved. Try again.");
    }
  };

  return (
    <section
      aria-label="Your take"
      class="rounded-3xl border border-border bg-surface p-4 shadow-lg md:p-6 md:shadow-none"
    >
      {problem && (
        <p role="alert" class="mb-4 rounded-xl bg-amber-soft px-4 py-3 text-sm text-amber">
          {problem}
        </p>
      )}

      {(phase.name === "idle" || phase.name === "starting") && (
        <>
          <p class="text-sm text-muted">
            Read the passage aloud at an easy, steady pace. Then record one take.
          </p>
          <button
            type="button"
            disabled={phase.name === "starting"}
            onClick={() => void record()}
            class="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-6 font-medium text-on-accent disabled:opacity-60 md:mt-4"
          >
            <MicIcon />
            {phase.name === "starting" ? "Starting…" : "Record"}
          </button>
        </>
      )}

      {phase.name === "recording" && (
        <Recording rec={phase.rec} started={phase.started} onStop={() => void stop(phase.rec)} />
      )}

      {phase.name === "recorded" && (
        <>
          <Player take={phase.take} label="Play mine" />
          <h3 class="mt-4 font-semibold md:mt-6">How did that take go?</h3>
          <div class="mt-3 grid grid-cols-3 gap-2">
            {TAKE_RATINGS.map(({ grade, label }) => {
              const due = dates.get(grade);
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => void rate(phase.take, grade)}
                  class="flex min-h-14 flex-col items-center justify-center rounded-xl border border-border px-2 py-2 hover:bg-accent-soft"
                >
                  <span class="font-medium">{label}</span>
                  {due && <span class="text-xs text-muted">{dueLabel(due, new Date())}</span>}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => void record()}
            class="mt-2 min-h-11 text-sm font-medium text-accent underline underline-offset-2 md:mt-4"
          >
            Record another take
          </button>
        </>
      )}

      {phase.name === "saved" && (
        <p role="status" class="text-sm">
          Saved. This passage comes back{" "}
          <strong>{dueLabel(phase.passage.dueAt, new Date())}</strong>.
        </p>
      )}
    </section>
  );
}

function Recording(props: { rec: ActiveRecording; started: number; onStop: () => void }) {
  const [seconds, setSeconds] = useState(0);
  const meter = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const tick = () => {
      setSeconds(Math.floor((Date.now() - props.started) / 1000));
      if (meter.current)
        meter.current.style.transform = `scaleX(${Math.max(0.02, props.rec.level())})`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [props.rec, props.started]);

  return (
    <div>
      <p class="flex items-center gap-2 font-medium" role="status">
        <span aria-hidden="true" class="size-3 animate-pulse rounded-full bg-amber" />
        Recording {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
      </p>
      <div aria-hidden="true" class="mt-3 h-2 overflow-hidden rounded-full bg-border">
        <div
          ref={meter}
          class="h-full origin-left rounded-full bg-accent transition-transform duration-75"
        />
      </div>
      <button
        type="button"
        onClick={props.onStop}
        class="mt-4 inline-flex min-h-12 items-center gap-2 rounded-xl bg-accent px-6 font-medium text-on-accent"
      >
        <span aria-hidden="true" class="size-3 rounded-sm bg-on-accent" />
        Stop
      </button>
    </div>
  );
}

const SPEEDS = [0.75, 1, 1.25];

/** Play a take, with a speed choice. */
export function Player({ take, label }: { take: Pick<Take, "data" | "mimeType">; label: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [url, setUrl] = useState("");
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    const u = URL.createObjectURL(new Blob([take.data], { type: take.mimeType }));
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [take]);

  useEffect(() => {
    if (audio.current) audio.current.playbackRate = speed;
  }, [speed, url]);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (a.paused) void a.play();
    else a.pause();
  };

  return (
    <div class="flex flex-wrap items-center gap-3">
      <audio
        ref={audio}
        src={url}
        preload="auto"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
      />
      <button
        type="button"
        onClick={toggle}
        class="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border px-4 font-medium hover:bg-accent-soft"
      >
        {playing ? <PauseIcon /> : <PlayIcon />}
        {playing ? "Pause" : label}
      </button>
      <div
        role="group"
        aria-label="Speed"
        class="flex overflow-hidden rounded-xl border border-border"
      >
        {SPEEDS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={speed === s}
            onClick={() => setSpeed(s)}
            class={
              "min-h-11 min-w-12 px-2 text-sm " +
              (speed === s
                ? "bg-accent-soft font-medium text-accent"
                : "text-muted hover:text-text")
            }
          >
            {s}×
          </button>
        ))}
      </div>
    </div>
  );
}

const iconProps = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  "stroke-width": 2,
  "stroke-linecap": "round",
  "stroke-linejoin": "round",
  "aria-hidden": "true",
} as const;

function MicIcon() {
  return (
    <svg {...iconProps}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  );
}
function PlayIcon() {
  return (
    <svg {...iconProps}>
      <path d="M7 5l12 7-12 7z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg {...iconProps}>
      <path d="M8 5v14M16 5v14" />
    </svg>
  );
}
