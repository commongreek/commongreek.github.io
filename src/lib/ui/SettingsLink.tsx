import { route } from "../router";
import { SETTINGS_HREF } from "../sections";

/** Settings icon in the header, next to the GitHub link. */
export function SettingsLink() {
  const current = route.value === "settings";
  return (
    <a
      href={SETTINGS_HREF}
      aria-label="Settings"
      title="Settings"
      aria-current={current ? "page" : undefined}
      class={
        "inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl hover:bg-accent-soft " +
        (current ? "bg-accent-soft text-accent" : "text-muted hover:text-text")
      }
    >
      {/* Sliders */}
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        aria-hidden="true"
      >
        <path d="M4 6h9M17 6h3M15 4v4M4 12h3M11 12h9M9 10v4M4 18h11M19 18h1M17 16v4" />
      </svg>
    </a>
  );
}
