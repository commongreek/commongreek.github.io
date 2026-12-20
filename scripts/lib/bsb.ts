// The Berean Standard Bible as one text file: a few header lines, then
// "<Book> <chapter>:<verse>\t<text>" on each line. Public domain.

/** Verse text by reference, "Mark 8:21". Verses the BSB leaves empty (Mark 7:16) are left out. */
export function parseBsb(text: string): Map<string, string> {
  const verses = new Map<string, string>();
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const tab = line.indexOf("\t");
    if (tab < 0) continue;
    const ref = line.slice(0, tab).trim();
    const verse = line.slice(tab + 1).trim();
    if (/^[1-3]? ?[A-Za-z ]+ \d+:\d+$/.test(ref) && verse) verses.set(ref, verse);
  }
  return verses;
}
