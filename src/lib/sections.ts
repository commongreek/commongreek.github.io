export type SectionId = "today" | "vocab" | "read" | "speak" | "progress";

export interface Section {
  id: SectionId;
  /** Label in the tab bar and sidebar. */
  label: string;
  /** Screen heading. */
  title: string;
}

export const SECTIONS: readonly Section[] = [
  { id: "today", label: "Today", title: "Today" },
  { id: "vocab", label: "Vocab", title: "Vocab review" },
  { id: "read", label: "Read", title: "Read" },
  { id: "speak", label: "Speak", title: "Speak along" },
  { id: "progress", label: "Progress", title: "Progress" },
];

export function sectionHref(id: SectionId): string {
  return `#/${id}`;
}

/** Turn a location hash such as "#/read" into a section id. Unknown hashes go to Today. */
export function parseRoute(hash: string): SectionId {
  const id = hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  return SECTIONS.find((s) => s.id === id)?.id ?? "today";
}
