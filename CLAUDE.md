# Common Greek (www)

A personal PWA for daily Koine Greek study: vocab with spaced repetition, reading the Greek New Testament, and speaking practice. One user, no backend.

Read these before starting work:

- `docs/plan.md`: the study method, research basis, features, and tech stack. The source of truth for *what* to build.
- `docs/design.md`: screens, names, theme tokens, and UI rules.
- `docs/roadmap.md`: build order with acceptance criteria. Work through it in order.

## Stack

- TypeScript (strict), Vite, Preact with `@preact/signals`.
- Tailwind CSS v4 via `@tailwindcss/vite` for all styling. No component library.
- `vite-plugin-pwa` for the service worker and manifest.
- Dexie (IndexedDB) for all user data. No server, no accounts, no sync in v1.
- `ts-fsrs` for scheduling vocab cards and spoken passages.
- A Node/TypeScript build script turns MorphGNT into per-book JSON. App and script share types.
- Output is static files for a free static host.

## Hard rules

- **Small and fast.** No large UI libraries. Load Greek text one book at a time. Never bundle audio. Self-host a subset of Gentium Book Plus. Check bundle size when adding a dependency.
- **Both themes.** Every screen works in light and dark mode (follows `prefers-color-scheme`; there is no theme switch in the app). Colors come only from the theme tokens in `docs/design.md`, exposed as Tailwind utilities (`bg-surface`, `text-muted`, `bg-accent`…). No raw hex values or default Tailwind palette colors (`blue-600`, `gray-500`) in components.
- **Two browsers.** Desktop is Brave (Chromium); phone is Safari on iPhone as an installed PWA. Test both. Recording must handle WebM/Opus (Brave) and MP4/AAC (Safari).
- **Plain language.** UI copy uses plain English. Grammar terms the learner must learn (declension, aorist, middle, etc.) get a dotted underline and a tap-to-open definition. Say "Speak along", not "shadowing".
- **Restored Koine pronunciation** (Randall Buth's system) everywhere sounds are described or generated.
- **Accessibility.** Real `<button>`/`<a>`/`<label>` elements, 44px touch targets, 4.5:1 text contrast in both themes.
- **Data licenses.** MorphGNT/SBLGNT and any audio have license terms. Keep attribution in the app's footer (a short credit line on every page, linking to `data/README.md`), in `data/README.md`, and in the `sources` field of the generated data files. Link to audio sources rather than copying audio unless the license allows it. Don't commit large raw data files; fetch them in the build script.
- **Storage safety.** Call `navigator.storage.persist()` on first run, and keep an export/import backup of all user data.

## Conventions

- Feature folders under `src/features/` (`today`, `vocab`, `read`, `speak`, `progress`, `settings`), shared code in `src/lib/`, data types in `src/types/`.
- Heavy work (pitch tracking, DTW, later the phoneme model) runs in Web Workers.
- Write unit tests (Vitest) for scheduling, passage coverage, and the Greek-to-IPA converter.
- Keep components small; state in signals or Dexie live queries, not prop chains.
- Styling is Tailwind utility classes in the markup. Extract a component, not a custom CSS class, when a pattern repeats. Put CSS in `src/styles/app.css` only for the theme, fonts and base element styles.

## Commands

Add these to `package.json` in the first milestone, then keep this list current:

- `npm run dev`: local dev server
- `npm run build`: type check and production build
- `npm run test`: Vitest
- `npm run data`: fetch and convert MorphGNT into `public/data/` (stub until milestone 2)
- `npm run preview`: serve the production build (also on the local network)
- `npm run lint`: ESLint
- `npm run format` / `npm run format:check`: Prettier (Markdown files are not formatted)
