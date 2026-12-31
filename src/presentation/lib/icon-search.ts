/**
 * Recherche dans la collection d'icônes de l'app (Hugeicons), pour l'icône d'une étude. Elle
 * interroge le même service Iconify que celui d'où `@iconify/react` charge déjà les icônes.
 * Seuls les mots tapés partent dans la requête.
 */

const SEARCH_URL = 'https://api.iconify.design/search';

/** Icônes proposées avant toute recherche : des thèmes d'étude courants. */
export const SUGGESTED_STUDY_ICONS = [
  'book-open-01', 'book-heart', 'bookmark-02', 'quill-write-01', 'favourite', 'heart-check',
  'star', 'sparkles', 'sun-03', 'moon-02', 'rainbow', 'cloud',
  'flash', 'fire', 'lamp', 'idea-01', 'church', 'hand-prayer',
  'crown', 'key-01', 'shield-01', 'anchor', 'road', 'compass-01',
  'mountain', 'tree-06', 'leaf-01', 'flower', 'wheat', 'grape',
  'bread-01', 'fish-food', 'water-energy', 'globe-02', 'home-01', 'user-group',
  'baby-01', 'gift', 'music-note-01', 'mail-01',
].map((n) => `hugeicons:${n}`);

/** Cherche des icônes Hugeicons par mot (anglais : « heart », « book »…). Lève une erreur si le service ne répond pas. */
export async function searchStudyIcons(query: string, signal?: AbortSignal): Promise<string[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `${SEARCH_URL}?query=${encodeURIComponent(q)}&prefix=hugeicons&limit=96`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`icon search ${res.status}`);
  const data = (await res.json()) as { icons?: unknown };
  return Array.isArray(data.icons)
    ? data.icons.filter((i): i is string => typeof i === 'string' && i.startsWith('hugeicons:'))
    : [];
}
