import { effect, signal } from "@preact/signals";
import { parseTheme, THEME_KEY, type ThemeChoice } from "./themeChoice";

export { nextTheme, type ThemeChoice } from "./themeChoice";

function readStored(): ThemeChoice {
  try {
    return parseTheme(localStorage.getItem(THEME_KEY));
  } catch {
    return "system";
  }
}

export const theme = signal<ThemeChoice>(readStored());

/** Keep <html data-theme> and local storage in step with the theme signal. */
export function startTheme(): void {
  effect(() => {
    const choice = theme.value;
    const root = document.documentElement;
    try {
      if (choice === "system") {
        delete root.dataset["theme"];
        localStorage.removeItem(THEME_KEY);
      } else {
        root.dataset["theme"] = choice;
        localStorage.setItem(THEME_KEY, choice);
      }
    } catch {
      // Storage can be blocked; the theme still applies for this visit.
    }
  });
}
