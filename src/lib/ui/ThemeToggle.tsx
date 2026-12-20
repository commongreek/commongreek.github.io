import { nextTheme, theme, type ThemeChoice } from "../theme";

const LABELS: Record<ThemeChoice, string> = {
  system: "Theme: system",
  light: "Theme: light",
  dark: "Theme: dark",
};

/** One button that cycles System → Light → Dark. */
export function ThemeToggle() {
  const choice = theme.value;
  return (
    <button
      type="button"
      onClick={() => (theme.value = nextTheme(choice))}
      aria-label={`${LABELS[choice]}. Change theme`}
      class="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-xl px-3 text-sm text-muted hover:bg-accent-soft hover:text-text"
    >
      <ThemeIcon choice={choice} />
      <span class="hidden md:inline">{LABELS[choice]}</span>
    </button>
  );
}

function ThemeIcon({ choice }: { choice: ThemeChoice }) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
    "aria-hidden": "true",
  } as const;
  if (choice === "light")
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    );
  if (choice === "dark")
    return (
      <svg {...common}>
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
    );
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18" />
      <path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" />
    </svg>
  );
}
