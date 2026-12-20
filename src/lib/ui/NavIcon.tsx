import type { SectionId } from "../sections";

const PATHS: Record<SectionId, string> = {
  today: "M4 12l5 5L20 6",
  vocab: "M4 6h11v14H4zM8 3h12v14",
  read: "M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zM21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z",
  speak: "M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  progress: "M4 20V10M10 20V4M16 20v-7M22 20H2",
};

export function NavIcon({ id }: { id: SectionId }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[id]} />
    </svg>
  );
}
