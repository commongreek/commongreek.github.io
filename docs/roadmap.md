# Roadmap

Build in this order. Each milestone should be usable on its own. Don't start v2 items until v1 is in daily use.

## v1

### 1. Project setup
- Vite + TypeScript (strict) + Preact + `@preact/signals`, Vitest, ESLint/Prettier.
- `vite-plugin-pwa` with a manifest (name "Common Greek"), installable on iPhone Safari and Brave.
- Tailwind CSS v4 via `@tailwindcss/vite`, set up with the theme tokens exactly as in `docs/design.md` (Tailwind setup), light and dark, following the system setting.
- App shell: bottom tabs on mobile, sidebar on desktop, five empty sections.
- **Done when:** `npm run build` passes, the app installs to the iPhone Home Screen and works offline.

### 2. Data pipeline
- `npm run data`: fetch MorphGNT (SBLGNT), convert to per-book JSON in `public/data/` (verse, token, lemma, parsing code, normalized form).
- Build a lemma frequency list for the whole NT.
- Add short glosses from MorphGNT's lexicon (`lexemes.yaml`, based on the Dodson lexicon), keyed by lemma. Every lemma must have a gloss.
- Record sources and licenses in `data/README.md`.
- **Done when:** one book loads in the browser in one request, and types are shared between script and app.

### 3. Storage
- Dexie schema: cards, review logs, passage schedules, recordings, routine log, settings.
- `navigator.storage.persist()` on first run.
- **Done when:** the database and its tables exist on first run, data survives a reload, and `persist()` is requested. (Export and import moved to milestone 4: there is no data to protect before the first reviews.)

### 4. Vocab
- Deck built from lemmas in NT frequency order; 5–10 new cards a day (setting).
- `ts-fsrs` scheduling; Again / Hard / Good / Easy with next interval shown.
- Card: Greek word, article, frequency, meaning, grammar info, an example verse. Play sound if audio exists.
- A small letter deck (letter + sound) for the first weeks, which can be retired.
- Export all data to one JSON file (recordings included as base64) and import it back. Finish this before daily use starts.
- **Done when:** a daily review session works, schedules persist, and export then import on a fresh browser restores everything.

### 4b. Word pronunciation
- Rule-based Greek-to-IPA converter for Restored Koine (`src/lib/koine.ts`, with tests), moved forward from v2.
- Word cards show "Say it" with a plain respelling (stressed syllable in capitals) and the IPA.
- **Done when:** every lemma gets a pronunciation, and the tested words match the letter deck rules.

### 5. Reader and passage picker
- Reader for one passage at a time; tap a word for lemma, parsing (in plain words), meaning, other occurrences, Add to deck.
- Coverage: share of tokens whose lemma is a known card. Show it per passage.
- Passage picker suggests the next passage at 95%+ coverage; re-read yesterday's passage first.
- Glossary popovers for grammar terms.
- **Done when:** the reader shows coverage and unknown words for any passage, and the picker suggests a sensible next one.

### 6. Today screen
- The five routine steps with done/next/todo state, time left, streak, next passage card.
- Steps link into their sections and are marked done when finished.
- **Done when:** a full daily session can be run from Today.

### 7. Speak along and spaced speaking
- Record takes with MediaRecorder (WebM/Opus and MP4/AAC).
- Playback of own take; speed control. The last take is kept next to the new one.
- **Record-only in v1:** no reference audio yet. KoineGreek.com's terms forbid deep-linking and limit downloads to patrons' personal use, and the only freely linkable Restored Koine readings are single chapters. Reference audio (added by the learner, stored only on the device) can come later.
- "Show how to say each word" puts the Restored Koine respelling under each word.
- Rating Stumbled / Okay / Smooth schedules the passage (roughly 1, 3, 7, 21, 60 days) via `ts-fsrs`.
- Due passages come first in the Speak along step.
- **Done when:** recording works on both iPhone Safari and Brave, and due passages come back on schedule.

### 8. Progress
- List of spoken passages with next date, last rating, strength.
- First vs latest take side by side; rating history.
- Monthly benchmark (John 1:1–5 on the 1st) with comparison.
- **Done when:** you can hear your first and latest takes of any passage.

## v2

- **Prosody compare:** pitch and loudness tracking plus DTW alignment in a Web Worker; overlay chart and flagged spots on the Speak along screen.
- **Phoneme check (desktop only):** the Greek-to-IPA converter from milestone 4b for the expected sounds, quantized wav2vec2 phoneme model via transformers.js, background download as described in `docs/plan.md` (Tech stack section), and highlighted differences.
- **Sync** between devices, only if needed.
