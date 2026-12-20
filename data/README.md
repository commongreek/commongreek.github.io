# Data sources and licenses

`npm run data` (`scripts/data.ts`) downloads the sources below at pinned commits,
keeps the downloads in `data/.cache/`, and writes the app's data to `public/data/`.
Neither folder is committed. The deploy workflow runs the script before each build.

The app's own code is under the MIT license (see `LICENSE`). The data has its own
licenses, listed here. The generated files also list their sources in a `sources` field.

## Sources

| Source | What we use | License | Pinned version |
| --- | --- | --- | --- |
| [SBL Greek New Testament (SBLGNT)](https://github.com/LogosBible/SBLGNT) | The Greek text (via MorphGNT), and the editors' paragraphs (from its XML) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) | commit `489e959` for the paragraphs |
| [MorphGNT: SBLGNT Edition](https://github.com/morphgnt/sblgnt) | Lemmas, parsing codes, normalized forms | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | commit `aaed91e` |
| [MorphGNT Morphological Lexicon](https://github.com/morphgnt/morphological-lexicon) | Short meanings and dictionary forms (`lexemes.yaml`) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) | commit `0dca2af` |
| [Dodson Greek-English Lexicon](https://github.com/biblicalhumanities/Dodson-Greek-Lexicon) | Not downloaded; the meanings in `lexemes.yaml` are based on it | Public domain ([CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)) | — |
| [Berean Standard Bible (BSB)](https://bereanbible.com) | English of the example verses (`bsb.txt`) | Public domain ("dedicated to the public domain", [terms](https://berean.bible/terms.htm)) | sha256 `2ac3af1…` (the URL has no version, so the script checks the hash) |

Credits:

- SBLGNT: Copyright 2010 Society of Biblical Literature and Logos Bible Software.
- MorphGNT: Tauber, J. K., ed. (2017) _MorphGNT: SBLGNT Edition_. Version 6.12 [Data set]. https://github.com/morphgnt/sblgnt DOI: 10.5281/zenodo.376200
- MorphGNT Morphological Lexicon: James K. Tauber and contributors, https://github.com/morphgnt/morphological-lexicon
- Dodson: Jeffrey Dodson's lexicon of the Greek New Testament.
- BSB: The Holy Bible, Berean Standard Bible, BSB, produced in cooperation with Bible Hub,
  Discovery Bible, unfoldingWord, Bible Aquifer, OpenBible.com, and the Berean Bible
  Translation Committee. Dedicated to the public domain.

## License of the generated files

The files in `public/data/` (book files, `books.json`, `lexicon.json`, `examples/`, `passages.json`) are adapted from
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

## Grammar labels and example verses

- **Grammar labels** (`scripts/lib/grammar.ts`). Each lemma gets its most common MorphGNT
  part of speech and a plain label ("noun · masculine", "pronoun (this, that)"). Instead of
  "2nd declension", nouns and adjectives name a model word with the same endings, taken
  from the most frequent words: λόγος, ἔργον, φωνή, ἡμέρα, δόξα, μαθητής, ὄνομα, πόλις,
  βασιλεύς, ἔθνος, πατήρ, σάρξ, Ἠλίας, Ἰούδας (nouns) and ἀγαθός, ἅγιος, αἰώνιος, ἀληθής
  (adjectives). Words with their own forms say "irregular forms"; indeclinable words say
  "does not change form".
- **Example verses** (`public/data/examples/<n>.json`, 500 lemmas per file in frequency
  order). For each lemma: the shortest verse of 5 to 25 words that contains it, from John,
  1 John or Mark when there is one (the first-year reading in `docs/plan.md`), otherwise
  from any book. Each example has the same verse in English from the BSB, matched by
  book, chapter and verse; a verse with English is preferred (today every example has one).

## Reading passages

`passages.json` lists the passages the Read screen offers (`scripts/lib/passages.ts`).
They come from the paragraphs in the SBLGNT XML. A paragraph that starts inside a verse
starts at its next whole verse. A paragraph over 150 words is split at verse breaks into
parts of about equal length, and one under 20 words is joined to the next (or, at the end
of a book, to the one before). For each passage the file has the word count and how often
each lemma occurs, so the app can work out how much of it you know.

## What the script changes in the text

- SBLGNT marks the places where its apparatus lists variant readings with the signs
  ⸀ ⸁ ⸂ ⸃ ⸄ ⸅ (U+2E00 to U+2E05). Without the apparatus they mean nothing to a reader, so
  the script removes them from the printed text. Punctuation, the elision mark (δι’) and
  the double brackets ⟦ ⟧ stay.
- All Greek text is stored in Unicode NFC form.
- Nothing else in the text or the analysis is changed: each word keeps MorphGNT's text,
  normalized form, lemma, part of speech and parsing code.
- `lexicon.json` lists every lemma with its count in the New Testament, most frequent first.

## Letter sounds

The letter deck (`src/features/vocab/letters.ts`) teaches Restored Koine, Randall Buth's
system. The hints are our own wording.

- **Main source:** Randall Buth, "Ἡ Κοινὴ Προφορά: Notes on the Pronunciation System of
  Koiné Greek" (Biblical Language Center, 2012),
  <https://www.biblicallanguagecenter.com/wp-content/uploads/2012/08/Koine-Pronunciation-2012.pdf>.
  It gives the seven vowels ([i] ι/ει, [e] η, [ɛ] ε/αι, [a] α, [o] ο/ω, [u] ου, [y] υ/οι),
  αυ/ευ/ηυ with [v]/[f], soft β γ δ φ θ χ, no rough breathing, and a silent iota subscript.
- **Check:** "Modern and Koine Pronunciation", <https://grammar.katabiblon.com/?page=mo>,
  "Living Koine" column. It agrees with Buth where both cover a sound. It is the only
  source for ζ, λ, μ, ν, ξ, σ, ψ and for γ as "ng" in γγ, γκ, γξ, γχ.
- **Our choices where the sources are silent or differ:**
  - ρ is a tap, as in Modern Greek (Buth chooses consonants close to Modern Greek). The
    check page says a trill.
  - π, τ, κ have no puff of air, as in Modern Greek and both sources' examples (Buth: "t"
    in *stop*).
  - The accent is stress. Buth does not say this directly, but he rejects pitch accent as
    hard for learners and aims for a system close to Modern Greek, which uses stress.

## Word pronunciation

Word cards show how to say the word ("Say it": `LOH-ghohs [ˈlo.ɣos]`). The converter
(`src/lib/koine.ts`, with tests) uses the letter sounds above, plus these rules:

- **From Buth:** η is [e]; οι = υ = [y]; αυ/ευ/ηυ end in [v], or [f] before θ κ ξ π σ τ φ χ ψ;
  breathing marks and the small ι under a vowel are not said.
- **From the check page only:** γ is [ŋ] before γ κ ξ χ, and the next γ or κ is then [ɡ]
  (ἄγγελος [ˈaŋ.ɡɛ.los]); π after μ is [b] and τ after ν is [d] (πάντα [ˈpan.da]);
  σ is [z] before a voiced consonant (κόσμος [ˈko.zmos]).
- **Our choices:** the stress is on the syllable with the accent mark. αυ/ευ/ηυ at the end
  of a word end in [f], as in Modern Greek. Double consonants
  (λλ, ββ) are written as they are spelled, because neither source says how to say them.
  Syllables split so that each one starts with a consonant group that can start a Greek
  word (ἄν-θρω-πος). The respelling is our own. Each vowel has one spelling that English
  readers say the same way in any syllable: "ah" α, "eh" ε/αι, "ay" η, "ee" ι/ει, "oh" ο/ω,
  "oo" ου, "ü" υ/οι. Consonants: "gh" [ɣ], "y" [ʝ], "dh" [ð], "th" [θ], "kh" [x]. The card
  explains these under "How to read this".
