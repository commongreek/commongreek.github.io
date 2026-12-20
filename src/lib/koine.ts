// Greek to Restored Koine pronunciation (Randall Buth's system): IPA and a plain
// respelling. The sound of each letter matches the letter deck
// (src/features/vocab/letters.ts); the sources and our own choices are in
// data/README.md ("Letter sounds" and "Word pronunciation").

export interface Pronunciation {
  /** IPA with syllables: "ˈlo.ɣos". */
  ipa: string;
  /** Plain respelling, stressed syllable in capitals: "LOH-ghohs". */
  respelling: string;
}

interface Letter {
  ch: string;
  accent: boolean;
  diaeresis: boolean;
}

interface Unit {
  vowel: boolean;
  /** One letter, or two for a letter pair (αι, ου…). */
  text: string;
  accent: boolean;
}

const VOWELS = new Set("αεηιουω");
const PAIRS = new Set(["αι", "ει", "οι", "υι", "ου", "αυ", "ευ", "ηυ"]);
const VOICELESS = new Set("θκξπστφχψ");
const VOICED = new Set("βγδζλμνρ");

/** Consonant groups that can start a syllable (as they can start a Greek word). */
const ONSETS = new Set(
  (
    "βλ βρ γλ γν γρ δρ θλ θν θρ κλ κμ κν κρ κτ μν πλ πν πρ πτ σβ σθ σκ σμ σπ στ σφ σχ " +
    "τμ τρ φθ φλ φν φρ χθ χλ χν χρ σκλ σκρ σπλ σπρ στρ σφρ"
  ).split(" "),
);

const VOWEL_SOUNDS: Record<string, string> = {
  α: "a",
  ε: "ɛ",
  η: "e",
  ι: "i",
  ο: "o",
  ω: "o",
  υ: "y",
  αι: "ɛ",
  ει: "i",
  οι: "y",
  ου: "u",
  υι: "yi",
};

const CONSONANT_SOUNDS: Record<string, string> = {
  β: "v",
  δ: "ð",
  ζ: "z",
  θ: "θ",
  κ: "k",
  λ: "l",
  μ: "m",
  ν: "n",
  ξ: "ks",
  π: "p",
  ρ: "ɾ",
  τ: "t",
  φ: "f",
  χ: "x",
  ψ: "ps",
};

const FRONT = /^(i|e|ɛ|y)/;

/**
 * IPA to plain respelling. Each vowel has one spelling that English readers say the same
 * way in any syllable ("oh", never "o", which English reads two ways). See RESPELL_KEY.
 */
const RESPELL: [string, string][] = [
  ["yi", "üee"],
  ["ŋ", "ng"],
  ["ɣ", "gh"],
  ["ʝ", "y"],
  ["ð", "dh"],
  ["θ", "th"],
  ["x", "kh"],
  ["ɾ", "r"],
  ["ɡ", "g"],
  ["a", "ah"],
  ["ɛ", "eh"],
  ["e", "ay"],
  ["i", "ee"],
  ["o", "oh"],
  ["u", "oo"],
  ["y", "ü"],
];

/** How to read the respelling, for the "How to read this" key. */
export const RESPELL_KEY: readonly [spelling: string, sound: string][] = [
  ["ah", "“a” in father, but short"],
  ["eh", "“e” in bed"],
  ["ay", "“ay” in day, with no glide at the end (Greek η)"],
  ["ee", "“ee” in see"],
  ["oh", "“oh”, with no glide at the end, like Spanish no"],
  ["oo", "“oo” in food"],
  ["ü", "say “ee” with your lips rounded for “oo” (German ü)"],
  ["gh", "a soft “g” in the throat"],
  ["y", "“y” in yes"],
  ["dh", "“th” in this"],
  ["th", "“th” in thin"],
  ["kh", "“ch” in Scottish loch"],
  ["r", "a quick tap of the tongue, like “tt” in American butter"],
  ["p, t, k", "with no puff of air, as in spin, stop, skip"],
  ["CAPITALS", "the stressed syllable: say it a little louder and longer"],
];

/** The Restored Koine pronunciation of one Greek word. */
export function pronounce(word: string): Pronunciation {
  const units = toUnits(toLetters(word));
  const sounds = units.map((_, i) => soundOf(units, i));
  const syllables = syllabify(units);
  const stressed =
    syllables.length > 1 ? syllables.findIndex((s) => s.some((i) => units[i]?.accent)) : -1;

  const ipaParts = syllables.map((s) => s.map((i) => sounds[i]).join(""));
  const ipa = ipaParts.map((p, i) => (i === stressed ? "ˈ" : i === 0 ? "" : ".") + p).join("");
  const respelling = ipaParts
    .map((p, i) => {
      const plain = respell(p);
      return i === stressed ? plain.toUpperCase() : plain;
    })
    .join("-");
  return { ipa, respelling };
}

function toLetters(word: string): Letter[] {
  const letters: Letter[] = [];
  for (const ch of word.normalize("NFD").toLowerCase()) {
    const last = letters[letters.length - 1];
    if (ch === "\u0301" || ch === "\u0300" || ch === "\u0342") {
      if (last) last.accent = true;
    } else if (ch === "\u0308") {
      if (last) last.diaeresis = true;
    } else if (ch === "ς") {
      letters.push({ ch: "σ", accent: false, diaeresis: false });
    } else if (/[α-ω]/.test(ch)) {
      letters.push({ ch, accent: false, diaeresis: false });
    }
    // Anything else is not said: breathing marks, the small ι under a vowel, ’, length marks.
  }
  return letters;
}

function toUnits(letters: Letter[]): Unit[] {
  const units: Unit[] = [];
  for (let i = 0; i < letters.length; i++) {
    const a = letters[i];
    const b = letters[i + 1];
    if (!a) continue;
    if (b && !b.diaeresis && PAIRS.has(a.ch + b.ch)) {
      units.push({ vowel: true, text: a.ch + b.ch, accent: a.accent || b.accent });
      i++;
    } else {
      units.push({ vowel: VOWELS.has(a.ch), text: a.ch, accent: a.accent });
    }
  }
  return units;
}

function soundOf(units: Unit[], i: number): string {
  const u = units[i];
  if (!u) return "";
  const prev = units[i - 1];
  const next = units[i + 1];
  if (u.vowel) {
    const plain = VOWEL_SOUNDS[u.text];
    if (plain !== undefined) return plain;
    // αυ, ευ, ηυ: υ is "v", or "f" before a voiceless consonant or at the end of the word.
    const base = VOWEL_SOUNDS[u.text[0] ?? ""] ?? "";
    return base + (!next || VOICELESS.has(next.text) ? "f" : "v");
  }
  switch (u.text) {
    case "γ":
      if (prev?.text === "γ") return "ɡ"; // γγ = ŋɡ
      if (next && "γκξχ".includes(next.text)) return "ŋ";
      return next?.vowel && FRONT.test(soundOf(units, i + 1)) ? "ʝ" : "ɣ";
    case "κ":
      return prev?.text === "γ" ? "ɡ" : "k"; // γκ = ŋɡ
    case "π":
      return prev?.text === "μ" ? "b" : "p"; // μπ = mb
    case "τ":
      return prev?.text === "ν" ? "d" : "t"; // ντ = nd
    case "σ":
      return next && VOICED.has(next.text) ? "z" : "s";
    default:
      return CONSONANT_SOUNDS[u.text] ?? "";
  }
}

/** Unit indices for each syllable. One vowel (or letter pair) a syllable. */
function syllabify(units: Unit[]): number[][] {
  const vowels = units.flatMap((u, i) => (u.vowel ? [i] : []));
  if (vowels.length === 0) return [units.map((_, i) => i)];
  const syllables: number[][] = [];
  let start = 0;
  vowels.forEach((v, k) => {
    const nextVowel = vowels[k + 1];
    let end = units.length; // last syllable takes the rest
    if (nextVowel !== undefined) {
      // The consonants between two vowels: the longest group that can start a syllable
      // goes with the next vowel; the rest closes this syllable.
      let onset = v + 1;
      const cluster = () =>
        units
          .slice(onset, nextVowel)
          .map((u) => u.text)
          .join("");
      while (nextVowel - onset > 1 && !ONSETS.has(cluster())) onset++;
      end = onset;
    }
    syllables.push(range(start, end));
    start = end;
  });
  return syllables;
}

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from }, (_, i) => from + i);
}

function respell(ipa: string): string {
  let out = "";
  for (let i = 0; i < ipa.length;) {
    const match = RESPELL.find(([from]) => ipa.startsWith(from, i));
    if (match) {
      out += match[1];
      i += match[0].length;
    } else {
      out += ipa[i];
      i++;
    }
  }
  return out;
}
