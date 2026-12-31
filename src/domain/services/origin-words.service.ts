/**
 * Mots d'origine (spec 55) : relie chaque mot de la traduction à sa forme exacte dans le texte grec
 * ou hébreu, et transcrit le grec en lettres latines. Fonctions pures, sans dépendance.
 */

/** Ce dont le rapprochement a besoin d'un mot (traduction ou texte d'origine). */
export interface OriginToken {
  text: string;
  strong: string | null;
  /** Code grammatical du texte d'origine (ex. « P-2GS » : pronom, 2ᵉ personne, génitif, singulier). */
  morph?: string;
  /** Mot français que l'API associe au mot d'origine, quand elle le connaît. */
  gloss?: string;
}

/**
 * Familles de numéros Strong qui désignent le même mot sous plusieurs formes. La traduction garde
 * l'ancienne numérotation (un numéro par cas pour les pronoms personnels), le texte grec la
 * numérotation par mot du dictionnaire. Chaque entrée : numéro de la traduction → numéro du grec,
 * avec le cas qu'elle implique (N nominatif, G génitif, D datif, A accusatif).
 */
const STRONG_FAMILIES: Record<string, { root: string; caseLetter?: string }> = {
  // ἐγώ (je, me, moi, mon)
  G1473: { root: 'G1473', caseLetter: 'N' },
  G1691: { root: 'G1473', caseLetter: 'A' },
  G3165: { root: 'G1473', caseLetter: 'A' },
  G1698: { root: 'G1473', caseLetter: 'D' },
  G3427: { root: 'G1473', caseLetter: 'D' },
  G1700: { root: 'G1473', caseLetter: 'G' },
  G3450: { root: 'G1473', caseLetter: 'G' },
  // σύ (tu, te, toi, ton)
  G4771: { root: 'G4771', caseLetter: 'N' },
  G4571: { root: 'G4771', caseLetter: 'A' },
  G4671: { root: 'G4771', caseLetter: 'D' },
  G4675: { root: 'G4771', caseLetter: 'G' },
  // ἡμεῖς (nous, notre)
  G2249: { root: 'G2249', caseLetter: 'N' },
  G2248: { root: 'G2249', caseLetter: 'A' },
  G2254: { root: 'G2249', caseLetter: 'D' },
  G2257: { root: 'G2249', caseLetter: 'G' },
  // ὑμεῖς (vous, votre)
  G5210: { root: 'G5210', caseLetter: 'N' },
  G5209: { root: 'G5210', caseLetter: 'A' },
  G5213: { root: 'G5210', caseLetter: 'D' },
  G5216: { root: 'G5210', caseLetter: 'G' },
  // Voir : l'aoriste ἰδεῖν est rangé sous οἶδα (G1492) par la traduction, sous ὁράω (G3708) par le grec.
  G1492: { root: 'G3708' },
};

/** Numéro de référence d'un Strong (la famille), pour comparer traduction et texte d'origine. */
export function strongRoot(code: string): string {
  return STRONG_FAMILIES[code]?.root ?? code;
}

/** Cas grammatical d'un pronom grec d'après son code (« P-2GS » → « G »), sinon null. */
function morphCase(morph?: string): string | null {
  if (!morph) return null;
  const m = /^P-[123]?([NGDAV])[SP]/.exec(morph);
  return m ? m[1] : null;
}

/** Forme comparable d'un mot français : minuscules, sans ponctuation ni espaces de bord. */
function plain(s: string | undefined): string {
  return (s ?? '').toLowerCase().replace(/[.,;:!?«»"“”()[\]]/g, '').trim();
}

/**
 * Pour chaque mot de la traduction, l'indice de sa forme dans le texte d'origine, ou null. Un mot
 * d'origine ne sert qu'une fois. On cherche d'abord dans la même famille Strong : avec le bon cas
 * (pronoms : « tes », G4675, va à σου et non à σοι), puis avec le même mot français, puis dans
 * l'ordre du verset. Sans famille commune, on tente le mot français seul.
 */
export function alignOrigin(translation: readonly OriginToken[], original: readonly OriginToken[]): (number | null)[] {
  const used = new Set<number>();
  const out: (number | null)[] = translation.map(() => null);

  translation.forEach((t, ti) => {
    if (!t.strong) return;
    const root = strongRoot(t.strong);
    const wantedCase = STRONG_FAMILIES[t.strong]?.caseLetter ?? null;
    const word = plain(t.text);
    const candidates = original
      .map((o, oi) => ({ o, oi }))
      .filter(({ o, oi }) => !used.has(oi) && o.strong != null && strongRoot(o.strong) === root);

    let pick =
      (wantedCase && candidates.find(({ o }) => morphCase(o.morph) === wantedCase)) ||
      (word && candidates.find(({ o }) => plain(o.gloss) === word)) ||
      candidates[0];

    if (!pick && word) {
      const byGloss = original.findIndex((o, oi) => !used.has(oi) && plain(o.gloss) === word);
      if (byGloss >= 0) pick = { o: original[byGloss], oi: byGloss };
    }
    if (pick) {
      used.add(pick.oi);
      out[ti] = pick.oi;
    }
  });
  return out;
}

/* ------------------------------------------------------------------ */
/* Transcription du grec                                              */
/* ------------------------------------------------------------------ */

const GREEK: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'ē', θ: 'th', ι: 'i', κ: 'k', λ: 'l', μ: 'm',
  ν: 'n', ξ: 'x', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'y', φ: 'ph', χ: 'ch', ψ: 'ps',
  ω: 'ō',
};
const ROUGH = '\u0314';
const VOWELS = 'αεηιουω';

/**
 * Transcrit une forme grecque en lettres latines, en minuscules (« Ἰησοῦς » → « iēsous », « ἀφέωνταί »
 * → « apheōntai »). L'esprit rude donne « h » (« ἁμαρτίαι » → « hamartiai »), υ après une voyelle
 * donne « u » (ου, αυ, ευ), γ devant γ, κ, ξ, χ donne « n ». La ponctuation est retirée.
 */
export function transliterateGreek(form: string): string {
  const words = form.normalize('NFD').toLowerCase().split(/\s+/).filter(Boolean);
  return words
    .map((w) => {
      const rough = w.includes(ROUGH);
      const letters = [...w.replace(/[\u0300-\u036f]/g, '')].filter((c) => c in GREEK);
      let res = '';
      letters.forEach((c, i) => {
        const prev = letters[i - 1];
        const next = letters[i + 1];
        if (c === 'γ' && next && 'γκξχ'.includes(next)) res += 'n';
        else if (c === 'υ' && prev && VOWELS.includes(prev) && prev !== 'υ') res += 'u';
        else res += GREEK[c];
      });
      if (rough) res = letters[0] === 'ρ' ? `rh${res.slice(1)}` : `h${res}`;
      return res;
    })
    .join(' ');
}

/* ------------------------------------------------------------------ */
/* Forme et prononciation affichées                                   */
/* ------------------------------------------------------------------ */

/**
 * Forme affichée sous un mot : la forme exacte du verset sans sa ponctuation (« σου. » → « σου »,
 * « מִן־ » → « מִן »), sinon la forme du dictionnaire (« Ἰησοῦς, οῦ, ὁ » → « Ἰησοῦς »).
 */
export function originForm(exact: string | null | undefined, lemma?: string): string {
  const clean = (exact ?? '').replace(/[\s.,;:·;!?()[\]«»"“”׃־]+$/u, '').replace(/^[\s([«"“]+/u, '').trim();
  if (clean) return clean;
  return (lemma ?? '').split(',')[0].trim();
}

/**
 * Prononciation affichée : le grec est transcrit depuis la forme exacte ; l'hébreu reprend la
 * prononciation du dictionnaire, première variante (« min ou minniy » → « min »).
 */
export function originPronunciation(form: string, lang: string | undefined, dictionaryTranslit?: string): string {
  if (lang === 'hebrew') return (dictionaryTranslit ?? '').split(/\s+ou\s+/)[0].trim();
  return transliterateGreek(form);
}
