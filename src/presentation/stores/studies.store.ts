'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { BOOKMARK_COLORS } from '@/src/domain/entities';
import {
  FAVORITES_STUDY_ID,
  FAVORITES_STUDY_NAME,
  type StudiesSnapshot,
  type Study,
  type StudyVerse,
} from '@/src/domain/entities/study.entity';
import {
  FAVORITES_STUDY_COLOR,
  importLegacy,
  mergeSnapshots,
  moveVerse as moveInList,
  parseSnapshot,
  type LegacyCollections,
} from '@/src/domain/services/study.service';
import { jsonStorage } from './multi-key-storage';

/**
 * Études (spec 56) : listes nommées et ordonnées de versets. Elles remplacent les groupes de
 * signets et les favoris, repris automatiquement (`runImport`). Les anciennes clés restent en place
 * jusqu'à la version suivante.
 */

const STORAGE_KEY = 'bymStudies';

export type StudyVerseInput = Omit<StudyVerse, 'addedAt'>;

function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

interface StudiesState extends StudiesSnapshot {
  /** Dernière étude ouverte sur cet appareil (non synchronisée). */
  lastOpenedId: string | null;
  hydrated: boolean;
  createStudy: (name: string, color?: string) => string;
  renameStudy: (id: string, name: string) => void;
  setStudyColor: (id: string, color: string) => void;
  /** Choisit l'icône d'une étude, ou la retire (`null`) pour revenir à la pastille de couleur. */
  setStudyIcon: (id: string, icon: string | null) => void;
  removeStudy: (id: string) => void;
  /** Range les versets dans l'étude ; ceux qui y sont déjà restent à leur place. */
  addVerses: (studyId: string, verses: StudyVerseInput[]) => void;
  /** Retire les versets de l'étude. */
  removeVerses: (studyId: string, verseIds: string[]) => void;
  /** Range tous les versets s'il en manque un, sinon les retire tous. */
  toggleVerses: (studyId: string, verses: StudyVerseInput[]) => void;
  moveVerse: (studyId: string, from: number, to: number) => void;
  /** Remet un verset retiré à sa place (« Annuler »). */
  insertVerse: (studyId: string, verse: StudyVerse, index: number) => void;
  setLastOpened: (id: string | null) => void;
  /** Crée l'étude « Favoris » si elle n'a jamais existé (jamais après une suppression). */
  ensureFavorites: () => void;
  /** Reprend les anciens signets et favoris pas encore repris. */
  runImport: (legacy: LegacyCollections) => void;
  /** Fusionne l'état venu d'un autre appareil. */
  mergeRemote: (remote: StudiesSnapshot) => void;
}

const touch = (s: Study) => {
  s.updatedAt = Date.now();
};

export const useStudies = create<StudiesState>()(
  persist(
    immer((set, get) => ({
      studies: [],
      imported: [],
      deleted: [],
      lastOpenedId: null,
      hydrated: false,

      createStudy: (name, color) => {
        const id = uid();
        const ts = Date.now();
        set((s) => {
          const c = color ?? BOOKMARK_COLORS[s.studies.length % BOOKMARK_COLORS.length];
          s.studies.push({ id, name: name.trim() || 'Nouvelle étude', color: c, createdAt: ts, updatedAt: ts, verses: [] });
        });
        return id;
      },

      renameStudy: (id, name) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === id);
          if (st && name.trim()) {
            st.name = name.trim();
            touch(st);
          }
        }),

      setStudyColor: (id, color) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === id);
          if (st) {
            st.color = color;
            touch(st);
          }
        }),

      setStudyIcon: (id, icon) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === id);
          if (!st) return;
          if (icon) st.icon = icon;
          else delete st.icon;
          touch(st);
        }),

      removeStudy: (id) =>
        set((s) => {
          s.studies = s.studies.filter((x) => x.id !== id);
          if (!s.deleted.includes(id)) s.deleted.push(id);
          if (s.lastOpenedId === id) s.lastOpenedId = null;
        }),

      addVerses: (studyId, verses) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === studyId);
          if (!st) return;
          const ts = Date.now();
          let added = false;
          for (const v of verses) {
            if (st.verses.some((x) => x.id === v.id)) continue;
            st.verses.push({ ...v, addedAt: ts });
            added = true;
          }
          if (added) touch(st);
        }),

      removeVerses: (studyId, verseIds) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === studyId);
          if (!st) return;
          const before = st.verses.length;
          st.verses = st.verses.filter((v) => !verseIds.includes(v.id));
          if (st.verses.length !== before) touch(st);
        }),

      toggleVerses: (studyId, verses) => {
        const st = get().studies.find((x) => x.id === studyId);
        if (!st || verses.length === 0) return;
        const all = verses.every((v) => st.verses.some((x) => x.id === v.id));
        if (all) get().removeVerses(studyId, verses.map((v) => v.id));
        else get().addVerses(studyId, verses);
      },

      insertVerse: (studyId, verse, index) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === studyId);
          if (!st || st.verses.some((x) => x.id === verse.id)) return;
          st.verses.splice(Math.max(0, Math.min(index, st.verses.length)), 0, verse);
          touch(st);
        }),

      moveVerse: (studyId, from, to) =>
        set((s) => {
          const st = s.studies.find((x) => x.id === studyId);
          if (!st || from === to) return;
          st.verses = moveInList(st.verses, from, to);
          touch(st);
        }),

      setLastOpened: (id) =>
        set((s) => {
          s.lastOpenedId = id;
        }),

      ensureFavorites: () =>
        set((s) => {
          const key = `study:${FAVORITES_STUDY_ID}`;
          if (s.studies.some((x) => x.id === FAVORITES_STUDY_ID)) return;
          if (s.deleted.includes(FAVORITES_STUDY_ID) || s.imported.includes(key)) return;
          const ts = Date.now();
          s.studies.unshift({
            id: FAVORITES_STUDY_ID,
            name: FAVORITES_STUDY_NAME,
            color: FAVORITES_STUDY_COLOR,
            createdAt: 0,
            updatedAt: ts,
            verses: [],
          });
          s.imported.push(key);
        }),

      runImport: (legacy) => {
        const { studies, imported, deleted } = get();
        const next = importLegacy({ studies, imported, deleted }, legacy, Date.now());
        if (next) set(next);
      },

      mergeRemote: (remote) => {
        const { studies, imported, deleted } = get();
        const next = mergeSnapshots({ studies, imported, deleted }, parseSnapshot(remote));
        set(next);
      },
    })),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => jsonStorage),
      partialize: (s) => ({
        studies: s.studies,
        imported: s.imported,
        deleted: s.deleted,
        lastOpenedId: s.lastOpenedId,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        const clean = parseSnapshot(state);
        state.studies = clean.studies;
        state.imported = clean.imported;
        state.deleted = clean.deleted;
        state.lastOpenedId = typeof state.lastOpenedId === 'string' ? state.lastOpenedId : null;
        state.hydrated = true;
      },
    },
  ),
);

/** Études qui contiennent ce verset. */
export function studiesOf(studies: readonly Study[], verseId: string): Study[] {
  return studies.filter((s) => s.verses.some((v) => v.id === verseId));
}

/** État synchronisé (sans la dernière étude ouverte, propre à l'appareil). */
export function studiesSnapshot(): StudiesSnapshot {
  const { studies, imported, deleted } = useStudies.getState();
  return { studies, imported, deleted };
}
