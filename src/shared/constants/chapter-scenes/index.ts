/**
 * Contenu éditorial d'un chapitre (spec 53) : qui parle, où, et quelles autres scènes. Écrit et relu
 * à la main, livre par livre ; un livre absent d'ici garde le panneau simple (livre et plan).
 */
export type SpeechKind = 'parole' | 'pensee' | 'citation';

/**
 * Bornes d'une parole dans un verset : ses premiers mots, puis ses derniers si le verset continue
 * après elle. Des mots plutôt que des positions : une révision du texte ailleurs ne décale rien, et
 * si ces mots changent, le verset entier s'allume.
 */
export type SpeechBounds = readonly [from: string, to?: string];

export interface SpeechSegment {
  /** Verset, ou premier et dernier verset d'une suite entièrement parlée. */
  v: number | readonly [number, number];
  /** Personnages (clés de `SPEAKERS`). Deux groupes peuvent dire la même parole. */
  by: readonly string[];
  /** Défaut : `parole`. */
  kind?: SpeechKind;
  /** Bornes par version ; absente = verset entier ; `null` = la parole n'est pas dans cette version. */
  at?: Readonly<Record<string, SpeechBounds | null>>;
}

export interface ChapterScenes {
  /** Lieux qui ont une page (clés de `PLACES`), avec leur premier verset ici. */
  places: readonly (readonly [placeId: string, verse: number])[];
  /** Autres scènes, sans page. */
  scenes: readonly (readonly [label: string, verse: number])[];
  speech: readonly SpeechSegment[];
}

export type BookScenes = Readonly<Record<number, ChapterScenes>>;

/**
 * Une source (spec 53) : ce que le lecteur peut vérifier, et où aller plus loin. Elle pointe un
 * renvoi interne dans la Bible, ou un lien externe ; l'intitulé porte la référence en clair.
 */
export interface Source {
  /** Le renvoi interne (ouvre le verset des trois versions). */
  ref?: { bookId: string; chapter: number; verse: number };
  /** Le lien externe (https, nouvel onglet). */
  href?: string;
  /** L'intitulé affiché ; pour un renvoi, la référence est écrite en toute lettre. */
  label: string;
  /** Ce que cette source permet de vérifier. */
  note?: string;
}

/** Un livre renseigné : ses chapitres, et ses sources communes à tous. */
export interface BookData {
  chapters: BookScenes;
  sources?: readonly Source[];
}

/** Livres déjà renseignés, chargés à la demande. */
const LOADERS: Record<string, () => Promise<BookData>> = {
  marc: () => import('./marc').then((m) => ({ chapters: m.MARC, sources: m.SOURCES })),
  aggee: () => import('./aggee').then((m) => ({ chapters: m.AGGEE, sources: m.SOURCES })),
  ruth: () => import('./ruth').then((m) => ({ chapters: m.RUTH, sources: m.SOURCES })),
  jonas: () => import('./jonas').then((m) => ({ chapters: m.JONAS, sources: m.SOURCES })),
  luc: () => import('./luc').then((m) => ({ chapters: m.LUC, sources: m.SOURCES })),
  jean: () => import('./jean').then((m) => ({ chapters: m.JEAN, sources: m.SOURCES })),
};

/** Ids des livres reliés — sert aux vérifications hors runtime (scripts/check-chapter-scenes.ts). */
export const SCENE_BOOKS = Object.keys(LOADERS);

export const hasScenes = (bookId: string): boolean => bookId in LOADERS;

export async function loadScenes(bookId: string): Promise<BookData | null> {
  return (await LOADERS[bookId]?.()) ?? null;
}
