# UI design

Reference prototypes (light and dark, mobile and desktop): https://claude.ai/artifact/FDknT4GamvEx5uDQ8yUB45

The prototypes are a guide, not pixel specs. Sample numbers in them are placeholders.

## Navigation

Five sections, in this order. Mobile uses a bottom tab bar; desktop uses a top bar with the app name, the section links centered in a row, and a Settings icon at the right. On mobile the Settings icon is at the top right.

Every page ends with a footer: one short credit line for the data sources (SBLGNT, MorphGNT and its lexicon, Dodson, the Berean Standard Bible, with their licenses), a "Data sources" link to `data/README.md`, and a "Code" link to the repository on GitHub. It is part of the page, not fixed, so on mobile it shows above the tab bar when you scroll to the end.

| Section | What it is |
| --- | --- |
| Today | The daily routine checklist, streak, next passage, and week summary |
| Vocab | Flashcard review (screen title "Vocabulary") |
| Read | The reader with tap-a-word details |
| Speak | Speak along: read aloud with the reader, record, compare, rate |
| Progress | Spoken passages, their schedule, take comparison, and the monthly benchmark |

## Daily routine steps

Use these names in the UI:

1. Vocab review
2. Speak along (due passages first, then a new one)
3. Read (re-read yesterday's passage, then a new one)
4. Retell (retell the passage, answer questions)
5. Grammar point

## Screens

- **Today:** progress bar ("2 of 5 done · about 16 min left"), step list with done/next/todo states and a Start button on the next step, streak pill, "Next passage" card showing coverage ("96% known · 2 new") and the first line of Greek. Desktop adds a "This week" card and the benchmark reminder.
- **Vocabulary:** progress count, card with the Greek word, article and NT frequency, Play sound, then meaning, grammar info and an example verse. Rating buttons: Again / Hard / Good / Easy, each showing its next interval.
- **Reader:** passage title, coverage pill, Greek text with verse numbers. Unknown words have an orange dotted underline; the selected word is highlighted. Word details (lemma, parsing, meaning, other occurrences, Add to deck, play) appear in a bottom sheet on mobile and a right panel on desktop.
- **Speak along:** queue line ("Due 1 of 2 · last spoken 3 days ago"), passage text with the current word highlighted, pitch-and-stress chart (reader vs you) with flagged spots listed below it, Play reader / Play mine / Speed buttons. After a take: "How did that take go?" with Stumbled / Okay / Smooth (each showing its next date) and "Record another take".
- **Progress:** list of spoken passages with next date, last rating and a strength bar. Selected passage shows first and latest takes side by side and a rating history. Monthly benchmark card with Compare.

## Glossary terms

Grammar terms the learner needs get a blue dotted underline. Tap (or click) opens a short popover with a one-sentence plain definition and an example. Orange dotted underline is reserved for unknown Greek words, so keep the two visually distinct.

## Theme tokens

| Token | Light | Dark |
| --- | --- | --- |
| bg | #F6F7F9 | #0F1216 |
| surface | #FFFFFF | #171B21 |
| border | #E2E5EA | #2A3039 |
| text | #14171C | #EEF1F5 |
| muted | #5B6472 | #9AA3B2 |
| accent | #2F55C8 | #8EA8FF |
| accentSoft | #EAF0FD | #1C2540 |
| onAccent | #FFFFFF | #0F1216 |
| amber | #8F4506 | #F0A84B |
| amberSoft | #FCEFDD | #2C2215 |

- Accent (blue) marks the primary action, progress, selection and the reader's pitch line.
- Amber (orange) marks the streak, unknown words, "Stumbled"/"Again", and your own pitch line.

## Tailwind setup

Styling uses Tailwind CSS v4 (`@tailwindcss/vite`). The tokens above are CSS custom properties that switch with the theme, mapped into Tailwind once, so components never need `dark:` variants for color:

```css
@import "tailwindcss";

:root {
  --bg: #F6F7F9; --surface: #FFFFFF; --border: #E2E5EA; --text: #14171C; --muted: #5B6472;
  --accent: #2F55C8; --accent-soft: #EAF0FD; --on-accent: #FFFFFF; --amber: #8F4506; --amber-soft: #FCEFDD;
}
@media (prefers-color-scheme: dark) {
  :root { /* dark values */ }
}

@theme inline {
  --color-bg: var(--bg); --color-surface: var(--surface); --color-border: var(--border);
  --color-text: var(--text); --color-muted: var(--muted); --color-accent: var(--accent);
  --color-accent-soft: var(--accent-soft); --color-on-accent: var(--on-accent);
  --color-amber: var(--amber); --color-amber-soft: var(--amber-soft);
  --font-greek: "Gentium Book Plus", serif;
  --font-sans: "Inter", system-ui, sans-serif;
}
```

- The theme follows the system setting (`prefers-color-scheme`). There is no theme switch in the app.
- Use only these colors (`bg-surface`, `text-muted`, `border-border`, `bg-accent text-on-accent`, `text-amber`…), never Tailwind's default palette.
- Greek text uses `font-greek`.
- Default Tailwind spacing, radius and type scales are fine; the sizes below are targets, not exact values.

## Type

- Greek: Gentium Book Plus (self-hosted, subset to Greek and Latin). Reading text 21px mobile / 24px desktop, line height 1.7.
- UI: Inter (or the system UI font if that saves load). Body 14–15px, labels 12px uppercase with letter spacing.

## Layout

- Mobile is designed at 390×844. Cards have 18–24px radius, 16px side margins.
- Desktop: top navigation bar, content padding 36–48px, reading column max 660px, detail panel 340–360px.
- Touch targets at least 44px.
