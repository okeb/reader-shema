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

/** Livres déjà renseignés, chargés à la demande. */
const LOADERS: Record<string, () => Promise<BookScenes>> = {
  marc: () => import('./marc').then((m) => m.MARC),
};

export const hasScenes = (bookId: string): boolean => bookId in LOADERS;

export async function loadScenes(bookId: string): Promise<BookScenes | null> {
  return (await LOADERS[bookId]?.()) ?? null;
}
