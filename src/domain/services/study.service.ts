import type { BookmarkGroup, BookmarkVerse } from '../entities/bookmark.entity';
import type { FavoriteVerse } from '../entities/favorite.entity';
import {
  FAVORITES_STUDY_ID,
  FAVORITES_STUDY_NAME,
  type StudiesSnapshot,
  type Study,
  type StudyVerse,
} from '../entities/study.entity';

/**
 * Règles des études (spec 56) : reprise des anciens signets et favoris, fusion entre appareils.
 * Fonctions pures : elles ne lisent ni stockage ni horloge (l'heure est passée en argument).
 */

/** Couleur de l'étude « Favoris ». */
export const FAVORITES_STUDY_COLOR = '#ef4444';

/** Id de l'étude reprise d'un groupe de signets : le même sur chaque appareil. */
export const studyIdForGroup = (groupId: string): string => `g-${groupId}`;

export interface LegacyCollections {
  groups: readonly BookmarkGroup[];
  bookmarks: readonly BookmarkVerse[];
  favorites: readonly FavoriteVerse[];
}

export const EMPTY_SNAPSHOT: StudiesSnapshot = { studies: [], imported: [], deleted: [] };

const byCreation = <T extends { createdAt: number }>(a: T, b: T) => a.createdAt - b.createdAt;

function toStudyVerse(x: BookmarkVerse | FavoriteVerse): StudyVerse {
  return {
    id: x.id,
    version: x.version,
    reference: x.reference,
    text: x.text,
    bookId: x.bookId,
    chapter: x.chapter,
    verse: x.verse,
    addedAt: x.createdAt,
  };
}

/**
 * Reprend les signets et favoris pas encore repris :
 *  - un groupe de signets devient une étude, même nom et même couleur, à son premier signet
 *    (les groupes vides « Mes versets » créés d'office sur chaque appareil ne deviennent rien) ;
 *  - ses signets deviennent les versets de l'étude, dans l'ordre d'ajout ;
 *  - les favoris rejoignent l'étude « Favoris ».
 * Chaque élément repris est marqué : relancer la reprise ne crée aucun doublon, et une étude
 * supprimée par le lecteur ne revient pas. Renvoie `null` quand il n'y a rien à reprendre.
 */
export function importLegacy(
  snapshot: StudiesSnapshot,
  legacy: LegacyCollections,
  now: number,
): StudiesSnapshot | null {
  const imported = new Set(snapshot.imported);
  const deleted = new Set(snapshot.deleted);
  const studies = snapshot.studies.map((s) => ({ ...s, verses: [...s.verses] }));
  const byId = new Map(studies.map((s) => [s.id, s]));
  let changed = false;

  const mark = (key: string) => {
    imported.add(key);
    changed = true;
  };

  /** L'étude d'accueil, créée si elle n'a jamais existé ; `null` si le lecteur l'a supprimée. */
  const target = (id: string, key: string, init: () => Study): Study | null => {
    const found = byId.get(id);
    if (found) return found;
    if (imported.has(key) || deleted.has(id)) return null;
    const study = init();
    studies.push(study);
    byId.set(id, study);
    mark(key);
    return study;
  };

  const add = (study: Study, v: StudyVerse) => {
    if (study.verses.some((x) => x.id === v.id)) return;
    study.verses.push(v);
    study.updatedAt = now;
  };

  const groups = new Map(legacy.groups.map((g) => [g.id, g]));
  for (const b of [...legacy.bookmarks].sort(byCreation)) {
    const key = `bm:${b.groupId}:${b.id}`;
    if (imported.has(key)) continue;
    const group = groups.get(b.groupId);
    const id = studyIdForGroup(b.groupId);
    const study = group
      ? target(id, `group:${b.groupId}`, () => ({
          id,
          name: group.name,
          color: group.color,
          createdAt: group.createdAt,
          updatedAt: now,
          verses: [],
        }))
      : byId.get(id) ?? null;
    if (!study && !group) continue; // groupe pas encore arrivé : on attend, sans marquer
    if (study) add(study, toStudyVerse(b));
    mark(key);
  }

  for (const f of [...legacy.favorites].sort(byCreation)) {
    const key = `fav:${f.id}`;
    if (imported.has(key)) continue;
    const study = target(FAVORITES_STUDY_ID, `study:${FAVORITES_STUDY_ID}`, () => ({
      id: FAVORITES_STUDY_ID,
      name: FAVORITES_STUDY_NAME,
      color: FAVORITES_STUDY_COLOR,
      createdAt: f.createdAt,
      updatedAt: now,
      verses: [],
    }));
    if (study) add(study, toStudyVerse(f));
    mark(key);
  }

  if (!changed) return null;
  return { studies, imported: [...imported], deleted: [...deleted] };
}

/**
 * Fusionne deux états venus de deux appareils : les marques et les suppressions s'additionnent ;
 * pour une même étude, la version modifiée le plus récemment l'emporte ; une étude supprimée
 * d'un côté disparaît des deux.
 */
export function mergeSnapshots(a: StudiesSnapshot, b: StudiesSnapshot): StudiesSnapshot {
  const deleted = new Set([...a.deleted, ...b.deleted]);
  const imported = new Set([...a.imported, ...b.imported]);
  const byId = new Map<string, Study>();
  for (const s of [...a.studies, ...b.studies]) {
    if (deleted.has(s.id)) continue;
    const prev = byId.get(s.id);
    if (!prev || s.updatedAt > prev.updatedAt) byId.set(s.id, s);
  }
  // Ordre stable (création, puis id) : deux appareils qui ont les mêmes études produisent le même
  // état, et la synchronisation ne republie pas sans fin.
  const studies = [...byId.values()].sort((x, y) => x.createdAt - y.createdAt || x.id.localeCompare(y.id));
  return { studies, imported: [...imported].sort(), deleted: [...deleted].sort() };
}

/** Déplace un verset dans l'ordre de l'étude (indices bornés). */
export function moveVerse(verses: readonly StudyVerse[], from: number, to: number): StudyVerse[] {
  const out = [...verses];
  if (from < 0 || from >= out.length) return out;
  const [item] = out.splice(from, 1);
  out.splice(Math.max(0, Math.min(to, out.length)), 0, item);
  return out;
}

const isNum = (x: unknown) => x === undefined || typeof x === 'number';

export function isValidStudyVerse(x: unknown): x is StudyVerse {
  if (!x || typeof x !== 'object') return false;
  const v = x as Record<string, unknown>;
  return (
    typeof v.id === 'string' &&
    typeof v.version === 'string' &&
    typeof v.reference === 'string' &&
    typeof v.text === 'string' &&
    typeof v.addedAt === 'number' &&
    isNum(v.chapter) &&
    isNum(v.verse)
  );
}

export function isValidStudy(x: unknown): x is Study {
  if (!x || typeof x !== 'object') return false;
  const s = x as Record<string, unknown>;
  return (
    typeof s.id === 'string' &&
    typeof s.name === 'string' &&
    typeof s.color === 'string' &&
    typeof s.createdAt === 'number' &&
    typeof s.updatedAt === 'number' &&
    Array.isArray(s.verses)
  );
}

/** Nom d'icône accepté pour une étude : une icône de la collection Hugeicons. */
export function isStudyIconName(x: unknown): x is string {
  return typeof x === 'string' && /^hugeicons:[a-z0-9]+(?:-[a-z0-9]+)*$/.test(x);
}

/** Lit un état inconnu (stockage, synchronisation, sauvegarde) en écartant ce qui est malformé. */
export function parseSnapshot(x: unknown): StudiesSnapshot {
  if (!x || typeof x !== 'object') return EMPTY_SNAPSHOT;
  const o = x as Record<string, unknown>;
  const strings = (v: unknown) => (Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : []);
  const studies = (Array.isArray(o.studies) ? o.studies : [])
    .filter(isValidStudy)
    .map((s) => {
      const { icon, ...rest } = s;
      return { ...rest, ...(isStudyIconName(icon) ? { icon } : {}), verses: s.verses.filter(isValidStudyVerse) };
    });
  return { studies, imported: strings(o.imported), deleted: strings(o.deleted) };
}
