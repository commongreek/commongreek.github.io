import {
  DATA_FORMAT,
  type BookFile,
  type BookId,
  type BookIndex,
  EXAMPLES_PER_FILE,
  type Example,
  type Examples,
  type Lexicon,
  type PassageIndex,
} from "../types/data";

// Files made by `npm run data`. The service worker keeps them for offline use:
// books.json and lexicon.json are saved at install, each book after its first load.
const base = `${import.meta.env.BASE_URL}data/`;

const loaded = new Map<string, Promise<unknown>>();

function load<T extends { format: number }>(path: string): Promise<T> {
  let promise = loaded.get(path) as Promise<T> | undefined;
  if (!promise) {
    promise = fetch(base + path).then(async (res) => {
      if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
      const data = (await res.json()) as T;
      if (data.format !== DATA_FORMAT)
        throw new Error(`${path} has data format ${data.format}, not ${DATA_FORMAT}`);
      return data;
    });
    promise.catch(() => loaded.delete(path)); // allow a retry after a failed load
    loaded.set(path, promise);
  }
  return promise;
}

/** The list of books. */
export const loadBookIndex = () => load<BookIndex>("books.json");

/** Every lemma, most frequent first, with its meaning. */
export const loadLexicon = () => load<Lexicon>("lexicon.json");

/** Every reading passage, with the lemma counts for coverage. */
export const loadPassages = () => load<PassageIndex>("passages.json");

/** One whole book in one request. */
export const loadBook = (id: BookId) => load<BookFile>(`books/${id}.json`);

/** The example verse for the lemma at this index in lexicon.entries (one file per 500). */
export async function loadExample(index: number): Promise<Example | undefined> {
  const file = Math.floor(index / EXAMPLES_PER_FILE);
  const data = await load<Examples>(`examples/${file}.json`);
  return data.examples[index - data.start];
}
