/**
 * Études : des listes nommées et ordonnées de versets (spec 56). Clé localStorage : `bymStudies`.
 *
 * Elles remplacent les groupes de signets et les favoris : un verset peut figurer dans plusieurs
 * études, une seule fois par étude, dans l'ordre choisi par le lecteur. Le lien entre une note et
 * une étude se calcule par la référence du verset ; il n'est pas enregistré.
 */

/** Id fixe de l'étude « Favoris », reprise des anciens favoris (même id sur chaque appareil). */
export const FAVORITES_STUDY_ID = 'favoris';
export const FAVORITES_STUDY_NAME = 'Favoris';

/** Verset rangé dans une étude. */
export interface StudyVerse {
  /** Id du verset, préfixé par la version : `${version}:${bookId}:${chapter}:${verse}`. */
  id: string;
  version: string;
  /** Référence affichée, ex. « Marc 2:5 ». */
  reference: string;
  /** Texte du verset au moment où il a été rangé. */
  text: string;
  bookId?: string;
  chapter?: number;
  verse?: number;
  addedAt: number;
}

export interface Study {
  id: string;
  name: string;
  /** Couleur (hex), reprise du groupe de signets d'origine. */
  color: string;
  /** Icône choisie (nom Hugeicons, ex. « hugeicons:book-open-01 ») ; sans elle, une pastille de couleur. */
  icon?: string;
  createdAt: number;
  /** Dernière modification (nom, couleur, versets, ordre) : départage deux appareils. */
  updatedAt: number;
  /** Versets dans l'ordre choisi. */
  verses: StudyVerse[];
}

/** Ce qui se synchronise : les études, les marques de reprise et les études supprimées. */
export interface StudiesSnapshot {
  studies: Study[];
  /** Anciennes données déjà reprises (`group:…`, `bm:…`, `fav:…`) : jamais reprises deux fois. */
  imported: string[];
  /** Ids des études supprimées, pour qu'un autre appareil ne les fasse pas revenir. */
  deleted: string[];
}
