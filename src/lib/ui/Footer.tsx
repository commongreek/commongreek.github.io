/** The app is open source; this is its repository. */
export const REPO_URL = "https://github.com/commongreek/commongreek.github.io";

/** Credits for the Greek text and word data, at the end of every page. */
export function Footer() {
  return (
    <footer class="mx-auto w-full max-w-[660px] px-4 pt-6 pb-[calc(4.5rem+env(safe-area-inset-bottom))] text-xs leading-relaxed text-muted md:px-0 md:pb-6">
      <p>
        Greek text: SBLGNT (CC BY 4.0). Word analysis and meanings: MorphGNT (CC BY-SA 3.0), with
        meanings based on the Dodson lexicon (public domain). English verses: Berean Standard Bible
        (public domain).
      </p>
      <p class="flex gap-6">
        <a
          href={`${REPO_URL}/blob/main/data/README.md`}
          target="_blank"
          rel="noreferrer"
          class={LINK}
        >
          Data sources
        </a>
        <a href={REPO_URL} target="_blank" rel="noreferrer" class={LINK}>
          Code
        </a>
      </p>
    </footer>
  );
}

const LINK = "inline-flex min-h-11 items-center underline underline-offset-2 hover:text-text";
