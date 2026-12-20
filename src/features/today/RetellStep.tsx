import { idOf } from "../../lib/passages";
import type { PassageEntry } from "../../types/data";

/** Retell: say today's passage again in simple Greek, or answer three questions aloud. */
export function RetellStep(props: {
  passage: PassageEntry | undefined;
  name: string;
  onDone: () => void;
}) {
  return (
    <div class="mt-4 border-t border-border pt-4 text-sm">
      {props.passage ? (
        <p>
          Tell{" "}
          <a
            href={`#/read/${idOf(props.passage)}`}
            class="text-accent underline underline-offset-2"
          >
            {props.name}
          </a>{" "}
          aloud in simple Greek, in your own words. Short sentences are fine.
        </p>
      ) : (
        <p>Read a passage first, then tell it aloud in simple Greek.</p>
      )}
      <p class="mt-3 text-muted">Or answer these aloud, in Greek if you can:</p>
      <ol class="mt-1 list-decimal space-y-1 pl-5 text-muted">
        <li>Who is in the passage?</li>
        <li>What happens, or what is said?</li>
        <li>What is the main point?</li>
      </ol>
      <p class="mt-3 text-muted">
        Then say what you do as you do it, for example{" "}
        <span lang="grc" class="font-greek text-text">
          ἀνοίγω τὴν θύραν
        </span>{" "}
        (I open the door).
      </p>
      <button
        type="button"
        onClick={props.onDone}
        class="mt-4 min-h-11 rounded-xl bg-accent px-5 font-medium text-on-accent"
      >
        Done
      </button>
    </div>
  );
}
