/**
 * Dernière position de lecture continue (livre, chapitre et premier verset visible), pour la reprise.
 * Clé localStorage : `bym:last-position`. Cf. spec 09.
 */
export interface ReadingPosition {
  bookId: string;
  chapter: number;
  /** Référence affichable, ex. « Jean 3 ». */
  reference: string;
  /** Premier verset visible à la dernière lecture (spec 56). Absent des positions plus anciennes. */
  verse?: number;
  /** Intertitre de la section de ce verset, s'il y en a un. */
  heading?: string;
  /** Horodatage de la dernière mise à jour. */
  at: number;
}