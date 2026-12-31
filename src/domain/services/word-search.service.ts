import type { SearchHit } from '@/src/domain/entities/search-hit.entity';
import { normalizeWord } from '@/src/domain/services/verse-compare.service';

/**
 * Recherche par mot (spec 46) : mots de la requête, repérage dans le texte d'un verset, tri des
 * résultats. Sans tenir compte des accents ni des majuscules. Pur, sans dépendance.
 */

/** Petits mots ignorés pour le surlignage et le tri (ils restent envoyés à l'API). */
const STOP_WORDS = new Set([
  'a', 'au', 'aux', 'ce', 'ces', 'd', 'de', 'des', 'du', 'en', 'et', 'il', 'ils', 'j', 'je', 'l', 'la', 'le',
  'les', 'leur', 'leurs', 'ma', 'mes', 'mon', 'ne', 'nous', 'ou', 'par', 'pas', 'pour', 'qu', 'que', 'qui',
  'sa', 'se', 'ses', 'son', 'sur', 'ta', 'tes', 'ton', 'tu', 'un', 'une', 'vous', 'y',
]);

/** Racine simple : sans pluriel final (« péchés » → « peche »). */
function stem(word: string): string {
  return word.length > 3 ? word.replace(/[sx]$/, '') : word;
}

/** Mots utiles de la requête, normalisés et sans doublon. */
export function searchTerms(query: string): string[] {
  const out: string[] = [];
  for (const raw of query.split(/[\s'’,;:.!?«»"()-]+/)) {
    const w = normalizeWord(raw);
    if (w.length < 2 || STOP_WORDS.has(w) || out.includes(w)) continue;
    out.push(w);
  }
  return out;
}

/**
 * Le mot du texte répond-il à un terme ? Même mot, même racine (« péché » pour « péchés »), ou,
 * pour un terme long, un mot de la même famille (« pardon », « pardonnés » pour « pardonner » :
 * six lettres communes au moins, trois de différence au plus). Un terme court (« foi ») doit être
 * exact, pour ne pas surligner « fois ».
 */
export function wordMatches(word: string, term: string): boolean {
  const w = normalizeWord(word);
  if (!w) return false;
  if (w === term) return true;
  if (term.length < 4) return false;
  const a = stem(w);
  const b = stem(term);
  if (a === b) return true;
  // Famille : préfixe commun d'au moins 6 lettres et au plus 3 lettres de différence en fin.
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i >= 6 && a.length - i <= 3 && b.length - i <= 3;
}

/** Morceau du texte d'un résultat ; `match` : à surligner. */
export interface MarkedPart {
  text: string;
  match: boolean;
}

/** Découpe le texte et marque les mots qui répondent à la requête. Le texte est gardé tel quel. */
export function markMatches(text: string, terms: string[]): MarkedPart[] {
  if (terms.length === 0) return [{ text, match: false }];
  const parts: MarkedPart[] = [];
  for (const piece of text.split(/([\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*)/u)) {
    if (!piece) continue;
    // « l'iniquité » : on teste le mot après l'apostrophe.
    const core = piece.split(/['’]/).pop() ?? piece;
    const match = /[\p{L}\p{N}]/u.test(piece) && terms.some((t) => wordMatches(core, t) || wordMatches(piece, t));
    const last = parts[parts.length - 1];
    if (last && last.match === match) last.text += piece;
    else parts.push({ text: piece, match });
  }
  return parts;
}

/** Nombre de termes de la requête présents dans le verset. */
function score(text: string, terms: string[]): number {
  const words = text.split(/[^\p{L}\p{N}'’]+/u).flatMap((w) => [w, w.split(/['’]/).pop() ?? w]);
  return terms.filter((t) => words.some((w) => wordMatches(w, t))).length;
}

/**
 * Trie les résultats : d'abord les versets qui contiennent le plus de mots de la requête, sous leur
 * forme ou de leur famille ; à égalité, l'ordre de l'API (pertinence). « foi » passe ainsi avant
 * « fois », que l'API rapproche.
 */
export function rankHits(hits: SearchHit[], terms: string[]): SearchHit[] {
  if (terms.length === 0) return hits;
  return hits
    .map((h, i) => ({ h, i, s: score(h.text, terms) }))
    .sort((x, y) => y.s - x.s || x.i - y.i)
    .map((x) => x.h);
}
