/**
 * Journal des révisions du texte (spec 40) : versets dont le texte a changé
 * d'une mise à jour à l'autre (endpoint `/changes/{version}`).
 */

/** Nature d'une révision : mots changés, ponctuation/casse seule, verset apparu ou disparu. */
export type TextRevisionKind = 'texte' | 'ponctuation' | 'ajout' | 'retrait';

/** Opération de diff au mot : `=` commun, `-` retiré, `+` ajouté. */
export type TextRevisionDiffOp = readonly ['=' | '-' | '+', string];

/** Compteur d'un livre dans un lot. `osis` = code OSIS (ex. "Gen"). */
export interface TextRevisionBookCount {
  osis: string;
  count: number;
}

/** Un lot de révisions = une mise à jour du texte publiée à une date. */
export interface TextRevisionBatch {
  /** Date ISO `AAAA-MM-JJ`. */
  date: string;
  count: number;
  kinds: Partial<Record<TextRevisionKind, number>>;
  books: TextRevisionBookCount[];
}

/** Journal d'une version : lots du plus récent au plus ancien. */
export interface TextRevisionJournal {
  version: string;
  batches: TextRevisionBatch[];
}

/** Un verset révisé. `before` absent pour un ajout, `after` absent pour un retrait. */
export interface TextRevisionVerse {
  chapter: number;
  verse: number;
  kind: TextRevisionKind;
  before: string | null;
  after: string | null;
  diff: TextRevisionDiffOp[];
}

/** Versets révisés d'un livre dans un lot. */
export interface TextRevisionBook {
  date: string;
  osis: string;
  verses: TextRevisionVerse[];
}

/** Révision d'un verset rattachée à la date de sa mise à jour (repère de lecture, spec 41). */
export interface DatedTextRevision {
  /** Date ISO `AAAA-MM-JJ` du lot. */
  date: string;
  revision: TextRevisionVerse;
}
