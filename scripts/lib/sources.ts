import type { BookId, DataSource } from "../../src/types/data.ts";

// Pinned commits, so every run makes the same data. See data/README.md for licenses.
export const MORPHGNT_COMMIT = "aaed91e57c8e4a8dc9a2383e129ca5e75fe6393d";
export const LEXEMES_COMMIT = "0dca2af89f413cbb24f617ddbdc347e9d798ddf3";
/** LogosBible/SBLGNT: its XML has the editors' paragraphs, which MorphGNT leaves out. */
export const SBLGNT_COMMIT = "489e9591fcb25c7d13c953247376aec4e3b5f431";

const MORPHGNT_BASE = `https://raw.githubusercontent.com/morphgnt/sblgnt/${MORPHGNT_COMMIT}`;
export const LEXEMES_URL = `https://raw.githubusercontent.com/morphgnt/morphological-lexicon/${LEXEMES_COMMIT}/lexemes.yaml`;

export const SBLGNT: DataSource = {
  name: "SBL Greek New Testament (SBLGNT)",
  credit: `Copyright 2010 Society of Biblical Literature and Logos Bible Software. Paragraphs from LogosBible/SBLGNT commit ${SBLGNT_COMMIT.slice(0, 7)}`,
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0/",
  url: "https://github.com/LogosBible/SBLGNT",
};

export const MORPHGNT: DataSource = {
  name: "MorphGNT: SBLGNT Edition",
  credit: `Tauber, J. K., ed. (2017) MorphGNT: SBLGNT Edition. Version 6.12. DOI: 10.5281/zenodo.376200. Commit ${MORPHGNT_COMMIT.slice(0, 7)}`,
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  url: "https://github.com/morphgnt/sblgnt",
};

export const LEXEMES: DataSource = {
  name: "MorphGNT Morphological Lexicon",
  credit: `James K. Tauber and contributors, morphgnt/morphological-lexicon (lexemes.yaml). Commit ${LEXEMES_COMMIT.slice(0, 7)}`,
  license: "CC BY-SA 3.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
  url: "https://github.com/morphgnt/morphological-lexicon",
};

export const DODSON: DataSource = {
  name: "Dodson Greek-English Lexicon",
  credit:
    "Jeffrey Dodson. The meanings in the MorphGNT Morphological Lexicon are based on this lexicon.",
  license: "Public domain (CC0 1.0)",
  licenseUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
  url: "https://github.com/biblicalhumanities/Dodson-Greek-Lexicon",
};

/** The BSB file has no version in its URL, so the build checks this hash. */
export const BSB_URL = "https://bereanbible.com/bsb.txt";
export const BSB_SHA256 = "2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96";

export const BSB: DataSource = {
  name: "Berean Standard Bible (BSB)",
  credit: "The Holy Bible, Berean Standard Bible, BSB. Dedicated to the public domain.",
  license: "Public domain",
  licenseUrl: "https://berean.bible/terms.htm",
  url: "https://bereanbible.com",
};

/** Sources of the generated files; see data/README.md. */
export const SOURCES: DataSource[] = [SBLGNT, MORPHGNT, LEXEMES, DODSON, BSB];

export interface BookSource {
  id: BookId;
  name: string;
  /** MorphGNT file name, e.g. "64-Jn-morphgnt.txt". */
  file: string;
}

const LIST: [BookId, string, string][] = [
  ["Matt", "Matthew", "61-Mt"],
  ["Mark", "Mark", "62-Mk"],
  ["Luke", "Luke", "63-Lk"],
  ["John", "John", "64-Jn"],
  ["Acts", "Acts", "65-Ac"],
  ["Rom", "Romans", "66-Ro"],
  ["1Cor", "1 Corinthians", "67-1Co"],
  ["2Cor", "2 Corinthians", "68-2Co"],
  ["Gal", "Galatians", "69-Ga"],
  ["Eph", "Ephesians", "70-Eph"],
  ["Phil", "Philippians", "71-Php"],
  ["Col", "Colossians", "72-Col"],
  ["1Thess", "1 Thessalonians", "73-1Th"],
  ["2Thess", "2 Thessalonians", "74-2Th"],
  ["1Tim", "1 Timothy", "75-1Ti"],
  ["2Tim", "2 Timothy", "76-2Ti"],
  ["Titus", "Titus", "77-Tit"],
  ["Phlm", "Philemon", "78-Phm"],
  ["Heb", "Hebrews", "79-Heb"],
  ["Jas", "James", "80-Jas"],
  ["1Pet", "1 Peter", "81-1Pe"],
  ["2Pet", "2 Peter", "82-2Pe"],
  ["1John", "1 John", "83-1Jn"],
  ["2John", "2 John", "84-2Jn"],
  ["3John", "3 John", "85-3Jn"],
  ["Jude", "Jude", "86-Jud"],
  ["Rev", "Revelation", "87-Re"],
];

export const BOOKS: BookSource[] = LIST.map(([id, name, code]) => ({
  id,
  name,
  file: `${code}-morphgnt.txt`,
}));

export function morphgntUrl(book: BookSource): string {
  return `${MORPHGNT_BASE}/${book.file}`;
}

/** The SBLGNT XML for a book: data/sblgnt/xml/<OSIS id>.xml. */
export function sblgntXmlUrl(book: BookSource): string {
  return `https://raw.githubusercontent.com/LogosBible/SBLGNT/${SBLGNT_COMMIT}/data/sblgnt/xml/${book.id}.xml`;
}
