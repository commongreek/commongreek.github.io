export type SectionId = "today" | "vocab" | "read" | "speak" | "progress";

/** Every screen: the five sections, plus Settings (opened from the header, not the tabs). */
export type RouteId = SectionId | "settings";

export const SETTINGS_HREF = "#/settings";

export interface Section {
  id: SectionId;
  /** Label in the tab bar and sidebar. */
  label: string;
  /** Screen heading. */
  title: string;
}

export const SECTIONS: readonly Section[] = [
  { id: "today", label: "Today", title: "Today" },
  { id: "vocab", label: "Vocab", title: "Vocabulary" },
  { id: "read", label: "Read", title: "Read" },
  { id: "speak", label: "Speak", title: "Speak along" },
  { id: "progress", label: "Progress", title: "Progress" },
];

export function sectionHref(id: SectionId): string {
  return `#/${id}`;
}

/** Turn a location hash such as "#/read" into a screen id. Unknown hashes go to Today. */
export function parseRoute(hash: string): RouteId {
  const id = hash.replace(/^#\/?/, "").split(/[/?]/)[0];
  if (id === "settings") return "settings";
  return SECTIONS.find((s) => s.id === id)?.id ?? "today";
}

/** The part of the hash after the screen: "#/read/John.1.1-1.5" → "John.1.1-1.5"; "" if none. */
export function parseParam(hash: string): string {
  const parts = hash.replace(/^#\/?/, "").split("?")[0]?.split("/") ?? [];
  return decodeURIComponent(parts.slice(1).join("/"));
}
