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
| [Dodson Greek-English Lexicon](https://github.com/biblicalhumanities/Dodson-Greek-Lexicon) | Short meanings and dictionary forms | Public domain ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)) | commit `74f7035` |

Credits:

- SBLGNT: Copyright 2010 Society of Biblical Literature and Logos Bible Software.
- MorphGNT: Tauber, J. K., ed. (2017) _MorphGNT: SBLGNT Edition_. Version 6.12 [Data set]. https://github.com/morphgnt/sblgnt DOI: 10.5281/zenodo.376200
- Dodson: Jeffrey Dodson's lexicon of the Greek New Testament, converted by Ulrik Sandborg-Petersen and the Biblical Humanities project.

## License of the generated files

The files in `public/data/` (book files, `books.json`, `lexicon.json`) are adapted from
MorphGNT, so they are shared under the same license, **CC BY-SA 3.0**, with credit to all
three sources above. The Greek text in them stays under CC BY 4.0.

## What the script changes

- All Greek text is stored in Unicode NFC form.
- Each word keeps MorphGNT's text, normalized form, lemma, part of speech and parsing code.
  Nothing in the text or the analysis is changed.
- Meanings come from Dodson by lemma. Where the two sources spell a lemma differently, the
  script tries the spelling without a bracketed letter (`οὕτω(ς)` → `οὕτως`), a match that
  ignores accents, and a hand-checked list of pairs in `scripts/lib/aliases.ts`. About 0.4%
  of words still have no meaning; all of these lemmas occur 14 times or fewer.
- `lexicon.json` lists every lemma with its count in the New Testament, most frequent first.
