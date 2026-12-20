# Data sources and licenses

`npm run data` (`scripts/data.ts`) downloads the sources below at pinned commits,
keeps the downloads in `data/.cache/`, and writes the app's data to `public/data/`.
Neither folder is committed. The deploy workflow runs the script before each build.

The app's own code is under the MIT license (see `LICENSE`). The data has its own
licenses, listed here. The generated files also list their sources in a `sources` field.

## Sources

| Source | What we use | License | Pinned version |
| --- | --- | --- | --- |
| [SBL Greek New Testament (SBLGNT)](https://github.com/LogosBible/SBLGNT) | The Greek text | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | via MorphGNT below |
| [MorphGNT: SBLGNT Edition](https://github.com/morphgnt/sblgnt) | Lemmas, parsing codes, normalized forms | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | commit `aaed91e` |
| [MorphGNT Morphological Lexicon](https://github.com/morphgnt/morphological-lexicon) | Short meanings and dictionary forms (`lexemes.yaml`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | commit `0dca2af` |
| [Dodson Greek-English Lexicon](https://github.com/biblicalhumanities/Dodson-Greek-Lexicon) | Not downloaded; the meanings in `lexemes.yaml` are based on it | Public domain ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)) | — |

Credits:

- SBLGNT: Copyright 2010 Society of Biblical Literature and Logos Bible Software.
- MorphGNT: Tauber, J. K., ed. (2017) _MorphGNT: SBLGNT Edition_. Version 6.12 [Data set]. https://github.com/morphgnt/sblgnt DOI: 10.5281/zenodo.376200
- MorphGNT Morphological Lexicon: James K. Tauber and contributors, https://github.com/morphgnt/morphological-lexicon
- Dodson: Jeffrey Dodson's lexicon of the Greek New Testament.

## License of the generated files

The files in `public/data/` (book files, `books.json`, `lexicon.json`) are adapted from
MorphGNT and its lexicon, so they are shared under the same license, **CC BY-SA 3.0**,
with credit to the sources above. The Greek text in them stays under CC BY 4.0.

## How meanings are chosen

Every lemma must have a meaning: a student who taps a word must always get one.
`npm run data` fails if any lemma in the text has no meaning.

1. **Hand-written meanings** in `scripts/lib/overrides.ts` come first (see below).
2. Otherwise the meaning and dictionary form come from `lexemes.yaml`, matched by the
   **exact** lemma. `lexemes.yaml` uses the same lemmas as the text, so there is no
   guessing by spelling.
3. Two lemmas that are spelled the same but are different words have separate keys in
   `lexemes.yaml` (`μήν/N`, `μήν/X`). The script joins them into one meaning with the
   part of speech: "a month (noun); certainly (particle)".
4. The dictionary form is `full-citation-form` (for example "λόγος, ου, ὁ"), then
   Dodson's form, then the lemma itself.

### Meanings written for this project

These are not from a source. Each one says why it was needed.

| Lemma | Meaning | Reason |
| --- | --- | --- |
| συναπάγομαι | I am carried away with; I associate with | No meaning in `lexemes.yaml`. Uses: Gal 2:13, Rom 12:16. |
| ὀδυνάομαι | I am in pain, I suffer anguish | `lexemes.yaml` gives the active meaning "I torment, pain"; all NT uses are middle or passive (Luke 2:48; 16:24, 25; Acts 20:38). |

## What the script does not change

- All Greek text is stored in Unicode NFC form.
- Each word keeps MorphGNT's text, normalized form, lemma, part of speech and parsing code.
  Nothing in the text or the analysis is changed.
- `lexicon.json` lists every lemma with its count in the New Testament, most frequent first.
