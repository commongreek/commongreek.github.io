// The letter deck: Greek letters and letter pairs with their sounds in Restored Koine
// (Randall Buth's system). Sources and the reasons for each choice are in data/README.md
// ("Letter sounds"). The hints are our own plain wording.

export interface Letter {
  /** Card key, also used in the card id ("letter:αι"). */
  key: string;
  /** What the card shows: capital and small letter, or the pair. */
  shown: string;
  /** The letter's Greek name, or "" for a pair. */
  name: string;
  /** IPA, for reference. */
  ipa: string;
  /** How to say it, in plain English. */
  hint: string;
}

const VOICELESS = "θ, κ, ξ, π, σ, τ, φ, χ, ψ";

export const LETTERS: readonly Letter[] = [
  // Vowels
  { key: "α", shown: "Α α", name: "ἄλφα", ipa: "a", hint: "“a” in father, but short" },
  { key: "ε", shown: "Ε ε", name: "ἔψιλον", ipa: "ɛ", hint: "“e” in bed" },
  {
    key: "η",
    shown: "Η η",
    name: "ἦτα",
    ipa: "e",
    hint: "between ε and ι: like ε with the tongue higher; “ay” in day without the glide",
  },
  { key: "ι", shown: "Ι ι", name: "ἰῶτα", ipa: "i", hint: "“ee” in see" },
  { key: "ο", shown: "Ο ο", name: "ὂ μικρόν", ipa: "o", hint: "“o” in Spanish no" },
  {
    key: "υ",
    shown: "Υ υ",
    name: "ὖ ψιλόν",
    ipa: "y",
    hint: "say “ee” with your lips rounded for “oo” (German ü)",
  },
  { key: "ω", shown: "Ω ω", name: "ὦ μέγα", ipa: "o", hint: "the same sound as ο" },
  // Letter pairs
  { key: "αι", shown: "αι", name: "", ipa: "ɛ", hint: "the same sound as ε" },
  { key: "ει", shown: "ει", name: "", ipa: "i", hint: "the same sound as ι" },
  { key: "οι", shown: "οι", name: "", ipa: "y", hint: "the same sound as υ" },
  { key: "ου", shown: "ου", name: "", ipa: "u", hint: "“oo” in food" },
  { key: "αυ", shown: "αυ", name: "", ipa: "av, af", hint: `“av”; “af” before ${VOICELESS}` },
  { key: "ευ", shown: "ευ", name: "", ipa: "ev, ef", hint: `“ev”; “ef” before ${VOICELESS}` },
  { key: "ηυ", shown: "ηυ", name: "", ipa: "ev, ef", hint: "η’s sound + “v”, or “f” like ευ" },
  // Consonants
  { key: "β", shown: "Β β", name: "βῆτα", ipa: "v", hint: "“v” in very" },
  {
    key: "γ",
    shown: "Γ γ",
    name: "γάμμα",
    ipa: "ɣ, ʝ",
    hint: "a soft “g” in the throat; like “y” in yes before ε, η, ι, αι, ει, οι, υ; “ng” in γγ, γκ, γξ, γχ",
  },
  { key: "δ", shown: "Δ δ", name: "δέλτα", ipa: "ð", hint: "“th” in this" },
  { key: "ζ", shown: "Ζ ζ", name: "ζῆτα", ipa: "z", hint: "“z” in zone" },
  { key: "θ", shown: "Θ θ", name: "θῆτα", ipa: "θ", hint: "“th” in thin" },
  { key: "κ", shown: "Κ κ", name: "κάππα", ipa: "k", hint: "“k” in skip, with no puff of air" },
  { key: "λ", shown: "Λ λ", name: "λάμβδα", ipa: "l", hint: "“l” in land" },
  { key: "μ", shown: "Μ μ", name: "μῦ", ipa: "m", hint: "“m” in move" },
  { key: "ν", shown: "Ν ν", name: "νῦ", ipa: "n", hint: "“n” in new" },
  { key: "ξ", shown: "Ξ ξ", name: "ξεῖ", ipa: "ks", hint: "“x” in fox" },
  { key: "π", shown: "Π π", name: "πεῖ", ipa: "p", hint: "“p” in spin, with no puff of air" },
  {
    key: "ρ",
    shown: "Ρ ρ",
    name: "ῥῶ",
    ipa: "ɾ",
    hint: "a quick tap of the tongue, like “tt” in American butter",
  },
  {
    key: "σ",
    shown: "Σ σ ς",
    name: "σίγμα",
    ipa: "s",
    hint: "“s” in see; written ς at the end of a word",
  },
  { key: "τ", shown: "Τ τ", name: "ταῦ", ipa: "t", hint: "“t” in stop, with no puff of air" },
  { key: "φ", shown: "Φ φ", name: "φεῖ", ipa: "f", hint: "“f” in fee" },
  { key: "χ", shown: "Χ χ", name: "χεῖ", ipa: "x", hint: "“ch” in Scottish loch" },
  { key: "ψ", shown: "Ψ ψ", name: "ψεῖ", ipa: "ps", hint: "“ps” in lips" },
];

/** Shown with the deck: rules that need no card of their own. */
export const LETTER_NOTES: readonly string[] = [
  "Breathing marks (ἁ, ἀ) are not said: ὁ sounds like “o”.",
  "A small ι written under a vowel (ᾳ, ῃ, ῳ) is not said.",
  "Say the syllable with the accent mark (ά, ᾶ, ὰ) a little louder and longer. In “Say it” on word cards, that syllable is in capitals: LOH-ghohs.",
];

/** New letter cards a day while the letter deck is on: 31 cards in about 4 days. */
export const LETTERS_PER_DAY = 8;

/** Keys in study order, for the queue. */
export const LETTER_ORDER: readonly string[] = LETTERS.map((l) => l.key);
