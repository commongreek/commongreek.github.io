import { describe, expect, it } from "vitest";
import { pronounce } from "./koine";

const cases: [word: string, ipa: string, respelling: string][] = [
  ["λόγος", "ˈlo.ɣos", "LOH-ghohs"],
  ["ἀγάπη", "aˈɣa.pe", "ah-GHAH-pay"],
  ["θεός", "θɛˈos", "theh-OHS"],
  ["καί", "kɛ", "keh"],
  ["οὐρανός", "u.ɾaˈnos", "oo-rah-NOHS"],
  ["ἡμέρα", "eˈmɛ.ɾa", "ay-MEH-rah"],
  ["ὁ", "o", "oh"],
  // γ: "y" before e- and i-sounds, "ng" before γ κ ξ χ
  ["γίνομαι", "ˈʝi.no.mɛ", "YEE-noh-meh"],
  ["ἄγγελος", "ˈaŋ.ɡɛ.los", "AHNG-geh-lohs"],
  ["ἐγγύς", "ɛŋˈɡys", "ehng-GÜS"],
  // αυ, ευ: "v", or "f" before a voiceless consonant
  ["εὐαγγέλιον", "ɛv.aŋˈɡɛ.li.on", "ehv-ahng-GEH-lee-ohn"],
  ["πνεῦμα", "ˈpnɛv.ma", "PNEHV-mah"],
  ["εὐθύς", "ɛfˈθys", "ehf-THÜS"],
  ["αὐτός", "afˈtos", "ahf-TOHS"],
  // letter pairs that sound like one vowel
  ["Ἰησοῦς", "i.eˈsus", "ee-ay-SOOS"],
  ["υἱός", "yiˈos", "üee-OHS"],
  ["ποιέω", "pyˈɛ.o", "pü-EH-oh"],
  ["εἰμί", "iˈmi", "ee-MEE"],
  // a diaeresis splits a pair
  ["Μωϋσῆς", "mo.yˈses", "moh-ü-SAYS"],
  // σ is "z" before a voiced consonant; consonant groups that start a word stay together
  ["κόσμος", "ˈko.zmos", "KOH-zmohs"],
  ["ἄνθρωπος", "ˈan.θɾo.pos", "AHN-throh-pohs"],
  ["ἔσχατος", "ˈɛ.sxa.tos", "EH-skhah-tohs"],
  // μπ = mb, ντ = nd
  ["πέμπω", "ˈpɛm.bo", "PEHM-boh"],
  ["πάντα", "ˈpan.da", "PAHN-dah"],
  // the small ι under a vowel is not said
  ["ᾅδης", "ˈa.ðes", "AH-dhays"],
];

describe("pronounce", () => {
  it.each(cases)("%s", (word, ipa, respelling) => {
    expect(pronounce(word)).toEqual({ ipa, respelling });
  });

  it("gives the same result for decomposed input", () => {
    expect(pronounce("λόγος".normalize("NFD"))).toEqual(pronounce("λόγος"));
  });
});
