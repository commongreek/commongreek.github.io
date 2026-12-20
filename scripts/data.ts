// npm run data: download MorphGNT (SBLGNT) and its lexicon (lexemes.yaml), and write
// public/data/books.json, public/data/lexicon.json and public/data/books/<id>.json.
// Downloads are kept in data/.cache so later runs work offline.

import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { DATA_FORMAT, type BookFile, type BookIndex } from "../src/types/data.ts";
import {
  bookInfo,
  buildBook,
  buildExamples,
  splitExamples,
  buildLexicon,
  makeLookup,
  missingMeanings,
} from "./lib/build.ts";
import { parseLexemes } from "./lib/lexemes.ts";
import { GLOSS_OVERRIDES } from "./lib/overrides.ts";
import { parseMorphFile } from "./lib/morphgnt.ts";
import {
  BOOKS,
  LEXEMES_COMMIT,
  LEXEMES_URL,
  MORPHGNT_COMMIT,
  morphgntUrl,
  SOURCES,
} from "./lib/sources.ts";

const ROOT = join(dirname(new URL(import.meta.url).pathname), "..");
const CACHE = join(ROOT, "data", ".cache");
const OUT = join(ROOT, "public", "data");

async function download(url: string, name: string): Promise<string> {
  const path = join(CACHE, name);
  try {
    return await readFile(path, "utf8");
  } catch {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Download failed (${res.status}): ${url}`);
    const text = await res.text();
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, text);
    return text;
  }
}

async function writeJson(path: string, value: unknown): Promise<{ raw: number; gzip: number }> {
  const json = JSON.stringify(value);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, json);
  return { raw: Buffer.byteLength(json), gzip: gzipSync(json).length };
}

const kb = (n: number) => `${(n / 1024).toFixed(0)} kB`.padStart(7);

async function main() {
  console.log(`MorphGNT ${MORPHGNT_COMMIT.slice(0, 7)}, lexemes ${LEXEMES_COMMIT.slice(0, 7)}`);
  const lexemes = parseLexemes(
    await download(LEXEMES_URL, `lexemes-${LEXEMES_COMMIT.slice(0, 7)}.yaml`),
  );
  const lookup = makeLookup(lexemes, GLOSS_OVERRIDES);

  const parsed = await Promise.all(
    BOOKS.map(async (book) => {
      const text = await download(
        morphgntUrl(book),
        `morphgnt-${MORPHGNT_COMMIT.slice(0, 7)}/${book.file}`,
      );
      return { book, lines: parseMorphFile(text) };
    }),
  );

  await rm(OUT, { recursive: true, force: true });

  const index: BookIndex = { format: DATA_FORMAT, sources: SOURCES, books: [] };
  let largest = { id: "", gzip: 0 };
  const bookFiles: BookFile[] = [];
  for (const { book, lines } of parsed) {
    const file = buildBook(book, lines, lookup);
    bookFiles.push(file);
    const size = await writeJson(join(OUT, "books", `${book.id}.json`), file);
    index.books.push(bookInfo(file));
    if (size.gzip > largest.gzip) largest = { id: book.id, gzip: size.gzip };
    console.log(
      `${book.id.padEnd(7)} ${String(lines.length).padStart(6)} words ${kb(size.raw)} ${kb(size.gzip)} gzip`,
    );
  }
  await writeJson(join(OUT, "books.json"), index);

  const lexicon = buildLexicon(
    parsed.map((p) => p.lines),
    lookup,
  );
  const lexSize = await writeJson(join(OUT, "lexicon.json"), lexicon);

  console.log(
    `\nlexicon: ${lexicon.entries.length} lemmas, ${lexicon.tokens} words ${kb(lexSize.raw)} ${kb(lexSize.gzip)} gzip`,
  );
  console.log(`largest book: ${largest.id} ${kb(largest.gzip)} gzip`);

  const files = splitExamples(buildExamples(bookFiles, lexicon));
  const exSizes: number[] = [];
  for (const [n, file] of files.entries()) {
    exSizes.push((await writeJson(join(OUT, "examples", `${n}.json`), file)).gzip);
  }
  console.log(
    `examples: ${files.length} files; gzip ${exSizes.map((n) => Math.round(n / 1024)).join(", ")} kB`,
  );

  // Every word must have a meaning: a student who taps a word must always get one.
  const missing = missingMeanings(lexicon);
  if (missing.length > 0) {
    throw new Error(
      `${missing.length} lemmas have no meaning: ${missing.join(", ")}. ` +
        "Add them to scripts/lib/overrides.ts and data/README.md.",
    );
  }
  console.log("meanings: every lemma has one");
}

await main();
