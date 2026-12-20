// npm run data: download MorphGNT (SBLGNT), its lexicon (lexemes.yaml) and the Berean
// Standard Bible (English for the example verses), plus the SBLGNT XML for its paragraphs,
// and write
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
import { createHash } from "node:crypto";
import { parseBsb } from "./lib/bsb.ts";
import { parseLexemes } from "./lib/lexemes.ts";
import { buildPassages, paragraphStarts, passageIndex } from "./lib/passages.ts";
import { GLOSS_OVERRIDES } from "./lib/overrides.ts";
import { parseMorphFile } from "./lib/morphgnt.ts";
import {
  BOOKS,
  BSB_SHA256,
  BSB_URL,
  LEXEMES_COMMIT,
  LEXEMES_URL,
  MORPHGNT_COMMIT,
  morphgntUrl,
  SBLGNT_COMMIT,
  sblgntXmlUrl,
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
    const bytes = Buffer.from(await res.arrayBuffer()); // as served: keep a byte order mark
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, bytes);
    return bytes.toString("utf8");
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
      const xml = await download(
        sblgntXmlUrl(book),
        `sblgnt-${SBLGNT_COMMIT.slice(0, 7)}/${book.id}.xml`,
      );
      return { book, lines: parseMorphFile(text), starts: paragraphStarts(xml) };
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

  const rank = new Map(lexicon.entries.map((e, i) => [e[0], i]));
  const passages = bookFiles.flatMap((file, i) =>
    buildPassages(file, parsed[i]?.starts ?? [], rank),
  );
  const passageSize = await writeJson(join(OUT, "passages.json"), passageIndex(passages, SOURCES));
  const lengths = passages.map((p) => p[5]).sort((a, b) => a - b);
  console.log(
    `passages: ${passages.length}; words min ${lengths[0]}, median ${lengths[Math.floor(lengths.length / 2)]}, ` +
      `max ${lengths[lengths.length - 1]};${kb(passageSize.raw)}${kb(passageSize.gzip)} gzip`,
  );

  const bsbText = await download(BSB_URL, `bsb-${BSB_SHA256.slice(0, 7)}.txt`);
  const bsbHash = createHash("sha256").update(bsbText, "utf8").digest("hex");
  if (bsbHash !== BSB_SHA256)
    throw new Error(
      `bsb.txt has changed (sha256 ${bsbHash}). Check the new text and its license, ` +
        "then update BSB_SHA256 in scripts/lib/sources.ts and delete data/.cache/bsb-*.txt.",
    );
  const bsb = parseBsb(bsbText);
  const examples = buildExamples(
    bookFiles,
    lexicon,
    (book, chapter, verse) => bsb.get(`${book.name} ${chapter}:${verse}`) ?? "",
  );
  const noEnglish = examples.filter((e) => !e[5]);
  console.log(
    `english: BSB ${bsb.size} verses; ${noEnglish.length} examples without English` +
      (noEnglish.length ? ` (${noEnglish.map((e) => `${e[0]} ${e[1]}:${e[2]}`).join(", ")})` : ""),
  );
  const files = splitExamples(examples);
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
