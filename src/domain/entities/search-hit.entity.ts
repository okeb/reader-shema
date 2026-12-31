/** Un verset trouvé par la recherche par mot (spec 46). */
export interface SearchHit {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
}

/** Réponse de `GET /search` : versets trouvés, au plus `limit`. */
export interface WordSearchResult {
  /** `reference` quand l'API a lu une référence, sinon recherche par mots-clés et par sens. */
  mode: string;
  hits: SearchHit[];
}
