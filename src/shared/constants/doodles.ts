/**
 * Registre éditorial des doodles (spec 18) — illustration d'occasion qui remplace le logo.
 *
 * Source éditoriale versionnée en code : aucune API, aucun endpoint. `resolveDoodle(now)` décide,
 * côté client, quelle occasion (le cas échéant) est active pour une date donnée. Chaque occasion
 * peut porter un dessin (`art`) : une illustration SVG dessinée en code (cf. spec §4.4). Une
 * occasion sans dessin reste inscrite pour mémoire mais n'est jamais affichée (spec §4.2).
 */

/** Illustrations disponibles (cf. `m-doodle-renderer`, spec §4.4). */
export type DoodleArt = "bible" | "buisson-ardent" | "menorah";

/** Verset lié à l'occasion — ouvre la lecture en contexte via la route `/read` existante. */
export interface DoodleVerseRef {
  /** Slug de livre (ex. "exode"), validé par `getBookById` côté UI. */
  bookId: string;
  chapter: number;
  /** Sélection de versets (ex. "1-11"), optionnelle. */
  v?: string;
}

/** Créneau temporel d'une occasion, évalué sur la date courante (côté client). */
export type DoodleWhen =
  | { kind: "fixed"; /** Jour/mois grégorien fixe (ex. { day: 25, month: 12 }). */ day: number; month: number }
  | {
      kind: "season";
      /** Plage jour/mois → jour/mois, gère le passage à cheval sur l'année (ex. hiver 01/12 → 06/01). */
      from: { day: number; month: number };
      to: { day: number; month: number };
    }
  | {
      kind: "range";
      /** Plage ponctuelle `YYYY-MM-DD → YYYY-MM-DD` (anniversaires du projet, occasions uniques). */
      from: string;
      to: string;
    }
  | {
      kind: "weekly";
      /** Jour de la semaine, comme `Date#getDay()` : 0 = dimanche … 6 = samedi. */
      weekday: number;
    }
  | {
      kind: "hebrewManual";
      /**
       * Fêtes mobiles (Pâque, Shavouot, Souccot, Roch Hachana, Yom Kippour, Hanoukka) saisies
       * éditorialement : `{ <année de début>: { start, end } }`. La plage peut finir l'année suivante
       * (Hanoukka : fin décembre → début janvier). MVP sans conversion automatique (spec §8).
       */
      years: Record<number, { start: string; end: string }>;
    };

/** Une occasion de doodle. */
export interface Doodle {
  /** Slug unique (sert aussi de clé de persistance `bym:doodle-seen`). */
  id: string;
  /** Titre affiché dans la carte (ex. « Pâque (Pessah) »). */
  label: string;
  /** Description courte (1–2 phrases) affichée dans la carte. */
  description?: string;
  /** Verset lié (v1). Repli du dropdown quand `verses` est absent. */
  verseRef?: DoodleVerseRef;
  /** Versets liés affichés dans le dropdown (spec §4.6). `label` remplace la référence calculée. */
  verses?: { ref: DoodleVerseRef; label?: string }[];
  /** Lien externe facultatif (« En savoir plus → »). */
  source?: { label: string; url: string };
  when: DoodleWhen;
  /** Priorité : la plus haute gagne en cas de chevauchement (une fête bat une saison). */
  priority: number;
  /** Illustration qui remplace le logo. Sans dessin, l'occasion n'est jamais retenue (spec §4.2). */
  art?: DoodleArt;
}

/* ------------------------------------------------------------------ */
/* Registre éditorial                                                 */
/* ------------------------------------------------------------------ */

/**
 * Table des occasions. Seules celles qui portent un `art` s'affichent (spec §4.2) ; les autres sont
 * gardées pour mémoire, en attendant leur dessin.
 *
 * Pour tester localement : changez le `when` d'une occasion dessinée pour couvrir aujourd'hui (ex.
 * un `range` sur la date du jour), sans le committer.
 */
export const DOODLES: Doodle[] = [
  // ── Jour du Seigneur ─────────────────────────────────────────────────────────────────────
  // Chaque dimanche. Priorité basse : une fête (100) l'emporte, ex. un dimanche de Pessah.
  {
    id: "bible-dimanche",
    label: "La Parole",
    description: "Le jour du Seigneur : prendre le temps d'ouvrir les Écritures.",
    verses: [{ ref: { bookId: "psaumes", chapter: 119, v: "105" } }],
    when: { kind: "weekly", weekday: 0 },
    priority: 10,
    art: "bible",
  },

  // ── Fêtes hébraïques majeures (2026 — saisie éditoriale annuelle, cf. spec §8) ─────────────
  // Dates grégorienne 2026 (les fêtes commencent la veille au coucher du soleil ; on couvre les
  // jours de fête eux-mêmes). Priorité 100 : une fête bat une saison. À mettre à jour chaque année
  // (ajouter l'année N+1 dans `years`, ou éditer les plages si passage en `range`).
  // Sources : hebcal / jcal 2026 ; Pessah 2027 saisi le 2026-12-29.
  // Pessah (buisson ardent) et Hanoukka (ménorah) ont un dessin ; les autres attendent le leur.
  {
    id: "pessah",
    label: "Pâque (Pessah)",
    description:
      "Au buisson ardent, Elohîm se révèle à Moshé et annonce la délivrance d'Égypte ; l'Agneau de la Pâque préfigure la rédemption accomplie en Yéhoshoua ha Mashiah.",
    verseRef: { bookId: "exode", chapter: 12, v: "1-14" },
    verses: [
      { ref: { bookId: "exode", chapter: 3, v: "1-14" } },
      { ref: { bookId: "exode", chapter: 12, v: "1-14" } },
    ],
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Pessa%27h" },
    when: {
      kind: "hebrewManual",
      years: {
        2026: { start: "2026-04-02", end: "2026-04-09" },
        2027: { start: "2027-04-22", end: "2027-04-29" },
      },
    },
    priority: 100,
    art: "buisson-ardent",
  },
  {
    // Fête de la Dédicace : choix éditorial (2026-12-31), le doodle revient chaque année à date fixe,
    // du 25 décembre au 1er janvier, sans suivre le calendrier hébraïque.
    id: "hanoukka",
    label: "Hanoukka (fête de la Dédicace)",
    description:
      "La fête de la Dédicace rappelle le Temple purifié et sa ménorah rallumée ; Yéhoshoua marche au Temple pendant cette fête, lui qui est la lumière du monde.",
    verses: [
      { ref: { bookId: "jean", chapter: 10, v: "22-23" } },
      { ref: { bookId: "jean", chapter: 8, v: "12" } },
      { ref: { bookId: "levitique", chapter: 24, v: "2-4" } },
    ],
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Hanoucca" },
    when: { kind: "season", from: { day: 25, month: 12 }, to: { day: 1, month: 1 } },
    priority: 100,
    art: "menorah",
  },
  {
    id: "shavouot",
    label: "Shavouot (Pentecôte)",
    description:
      "Don de la Torah au Sinaï et effusion de l'Esprit : les prémices de la moisson et la nouvelle alliance.",
    verseRef: { bookId: "exode", chapter: 20, v: "1-17" },
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Chavouot" },
    when: { kind: "hebrewManual", years: { 2026: { start: "2026-05-22", end: "2026-05-23" } } },
    priority: 100,
  },
  {
    id: "roch-hachana",
    label: "Roch Hachana",
    description:
      "Tête de l'année : son du shofar, mémoire de la création et appel à la repentance.",
    verseRef: { bookId: "levitique", chapter: 23, v: "23-25" },
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Roch_Hachana" },
    when: { kind: "hebrewManual", years: { 2026: { start: "2026-09-12", end: "2026-09-13" } } },
    priority: 100,
  },
  {
    id: "yom-kippour",
    label: "Yom Kippour",
    description:
      "Le grand jour des expiations : figure du pardon accompli une fois pour toutes en Yéhoshoua ha Mashiah.",
    verseRef: { bookId: "levitique", chapter: 16, v: "29-34" },
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Yom_Kippour" },
    when: { kind: "hebrewManual", years: { 2026: { start: "2026-09-21", end: "2026-09-21" } } },
    priority: 100,
  },
  {
    id: "souccot",
    label: "Souccot (Tentes)",
    description:
      "Les tentes : mémoire de la marche au désert et joie de la récolte — Dieu qui habite parmi nous.",
    verseRef: { bookId: "levitique", chapter: 23, v: "33-44" },
    source: { label: "En savoir plus sur Wikipédia", url: "https://fr.wikipedia.org/wiki/Souccot" },
    when: { kind: "hebrewManual", years: { 2026: { start: "2026-09-26", end: "2026-10-02" } } },
    priority: 100,
  },
];

/* ------------------------------------------------------------------ */
/* Résolution                                                          */
/* ------------------------------------------------------------------ */

/** `YYYY-MM-DD` (heure locale) — clé de persistance `bym:doodle-seen` (spec §6.2). */
export function doodleDayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function sameMonthDay(d: Date, day: number, month: number): boolean {
  return d.getMonth() + 1 === month && d.getDate() === day;
}

/** `true` si `d` est dans la saison (gère le chevauchement d'année). */
function inSeason(d: Date, from: { day: number; month: number }, to: { day: number; month: number }): boolean {
  const fromTuple = [from.month, from.day] as const;
  const toTuple = [to.month, to.day] as const;
  const cur = [d.getMonth() + 1, d.getDate()] as const;
  // Comparaison lexicographique sur (month, day) — valide car 1≤month≤12, 1≤day≤31.
  const cmp = (a: readonly [number, number], b: readonly [number, number]) =>
    a[0] === b[0] ? a[1] - b[1] : a[0] - b[0];
  if (cmp(fromTuple, toTuple) <= 0) {
    // Plage dans la même année : from <= cur <= to.
    return cmp(fromTuple, cur) <= 0 && cmp(cur, toTuple) <= 0;
  }
  // Plage à cheval (ex. 12 → 01) : cur >= from OU cur <= to.
  return cmp(cur, fromTuple) >= 0 || cmp(cur, toTuple) <= 0;
}

function parseYmd(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
}

/** `true` si l'occasion est active pour `now`. */
export function isDoodleActive(doodle: Doodle, now: Date): boolean {
  const w = doodle.when;
  switch (w.kind) {
    case "fixed":
      return sameMonthDay(now, w.day, w.month);
    case "season":
      return inSeason(now, w.from, w.to);
    case "range": {
      const from = parseYmd(w.from);
      const to = parseYmd(w.to);
      // Comparaison jour à jour (heure locale, 00h00) — on inclut toute la journée de `to`.
      const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const end = new Date(to.getFullYear(), to.getMonth(), to.getDate(), 23, 59, 59, 999);
      return cur >= from && cur <= end;
    }
    case "weekly":
      return now.getDay() === w.weekday;
    case "hebrewManual": {
      // Toutes les plages sont testées : une fête peut finir l'année suivante (Hanoukka), on ne
      // peut donc pas la chercher par l'année du jour courant.
      const cur = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      return Object.values(w.years).some((entry) => {
        const from = parseYmd(entry.start);
        const end = parseYmd(entry.end);
        const endInclusive = new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59, 999);
        return cur >= from && cur <= endInclusive;
      });
    }
  }
}

/**
 * Résout l'occasion active pour `now`, parmi celles qui ont un dessin (priorité la plus haute gagne ;
 * à priorité égale, la première déclarée l'emporte). Une occasion sans `art` est ignorée : elle ne
 * masque jamais une occasion dessinée (spec §4.2). Retourne `null` si aucune ne convient.
 *
 * Pure: aucun effet de bord, déterministe pour une date donnée — appelable côté client après montage
 * (jamais pendant le SSR, cf. `useDoodle`).
 */
export function resolveDoodle(now: Date, doodles: Doodle[] = DOODLES): Doodle | null {
  let best: Doodle | null = null;
  for (const d of doodles) {
    if (!d.art || !isDoodleActive(d, now)) continue;
    if (!best || d.priority > best.priority) best = d;
  }
  return best;
}