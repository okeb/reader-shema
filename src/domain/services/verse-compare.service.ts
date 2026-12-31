/**
 * Comparaison d'un verset entre plusieurs versions (spec 47, « Comparer ») : repère les mots d'une
 * version qui n'apparaissent pas dans toutes les autres. La comparaison ignore les majuscules, les
 * accents et la ponctuation. Fonction pure.
 */

export interface CompareToken {
  /** Morceau du texte tel qu'il s'affiche (mot, espace ou ponctuation). */
  text: string;
  /** Vrai pour un mot absent d'au moins une autre version. */
  differs: boolean;
}

/** Forme comparée d'un mot : minuscules, sans accents ni ponctuation. */
export function normalizeWord(word: string): string {
  return word
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '');
}

/** Découpe en mots et séparateurs, sans rien perdre du texte. */
function split(text: string): string[] {
  return text.split(/([^\p{L}\p{N}'’-]+)/u).filter((t) => t !== '');
}

/**
 * Pour chaque texte, ses morceaux, chaque mot marqué s'il manque dans au moins un autre texte.
 * Les élisions (« l'homme ») sont comparées sans l'apostrophe ; un texte vide ne compte pas.
 */
export function compareTexts(texts: readonly string[]): CompareToken[][] {
  const words = texts.map((t) => new Set(split(t).map(normalizeWord).filter(Boolean)));
  const present = texts.map((t) => t.trim() !== '');
  return texts.map((text, i) =>
    split(text).map((piece) => {
      const key = normalizeWord(piece);
      if (!key) return { text: piece, differs: false };
      const differs = words.some((set, j) => j !== i && present[j] && !set.has(key));
      return { text: piece, differs };
    }),
  );
}
