import { Fragment } from "preact";
import { pronounce } from "../../lib/koine";
import type { BookFile, PassageEntry } from "../../types/data";
import { versesOf } from "../read/usePassageText";

/** The passage to read aloud. With `sounds`, each word shows its respelling under it. */
export function SpeakText({
  book,
  entry,
  sounds,
}: {
  book: BookFile;
  entry: PassageEntry;
  sounds: boolean;
}) {
  return (
    <div lang="grc" class={"font-greek text-2xl " + (sounds ? "leading-normal" : "leading-[2.2]")}>
      {versesOf(book, entry).map(([chapter, verse, tokens], vi) => (
        <Fragment key={`${chapter}:${verse}`}>
          <sup class="mr-1 font-sans text-xs text-muted">
            {vi === 0 || verse === 1 ? `${chapter}:${verse}` : verse}
          </sup>
          {tokens.map(([text, word], ti) =>
            sounds ? (
              <span key={ti} class="mr-3 mb-3 inline-flex flex-col align-top">
                <span>{text}</span>
                <span lang="en" class="font-sans text-sm text-muted">
                  {pronounce(word).respelling}
                </span>
              </span>
            ) : (
              <Fragment key={ti}>{text} </Fragment>
            ),
          )}
        </Fragment>
      ))}
    </div>
  );
}
