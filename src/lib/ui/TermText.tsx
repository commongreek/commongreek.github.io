import { Fragment } from "preact";
import { useState } from "preact/hooks";
import { GLOSSARY, type TermId } from "../glossary";
import type { Part } from "../parsing";

/**
 * Parts joined with " · ". Grammar terms have a blue dotted underline; tapping one shows
 * its definition below the line (tap again to close).
 */
export function TermText({ parts, id }: { parts: Part[]; id: string }) {
  const [open, setOpen] = useState<TermId | undefined>(undefined);
  const term = open && GLOSSARY[open];
  return (
    <div>
      <p>
        {parts.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && " · "}
            {typeof part === "string" ? (
              part
            ) : (
              <button
                type="button"
                aria-expanded={open === part.term}
                aria-controls={`${id}-term`}
                onClick={() => setOpen(open === part.term ? undefined : part.term)}
                class="text-accent underline decoration-accent decoration-dotted decoration-2 underline-offset-4"
              >
                {part.term}
              </button>
            )}
          </Fragment>
        ))}
      </p>
      <div id={`${id}-term`} aria-live="polite">
        {term && open && (
          <div class="mt-2 rounded-xl bg-accent-soft p-3 text-sm text-text">
            <p>
              <span class="font-semibold">{open}:</span> {term.definition}
            </p>
            <p class="mt-1 text-muted">
              For example,{" "}
              <span lang="grc" class="font-greek">
                {term.example.split(":")[0]}
              </span>
              :{term.example.split(":").slice(1).join(":")}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
