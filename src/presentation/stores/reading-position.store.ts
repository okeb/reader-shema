'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import type { ReadingPosition } from '@/src/domain/entities';
import { isRecord, jsonStorage, mergeField } from './multi-key-storage';

const STORAGE_KEY = 'bym:last-position';

function isValid(x: unknown): x is ReadingPosition {
  if (!x || typeof x !== 'object') return false;
  const p = x as Record<string, unknown>;
  return (
    typeof p.bookId === 'string' &&
    typeof p.chapter === 'number' &&
    typeof p.reference === 'string' &&
    typeof p.at === 'number'
  );
}

interface ReadingPositionState {
  position: ReadingPosition | null;
  hydrated: boolean;
  save: (pos: Omit<ReadingPosition, 'at'>) => void;
  /** Met à jour le verset lu dans le chapitre en cours, sans changer de chapitre. */
  saveVerse: (bookId: string, chapter: number, verse: number, heading?: string) => void;
  clear: () => void;
}

export const useReadingPosition = create<ReadingPositionState>()(
  persist(
    immer((set) => ({
      position: null,
      hydrated: false,

      save: (pos) =>
        set((s) => {
          // Même chapitre : on garde le verset déjà noté (changement de version, rechargement).
          const prev = s.position;
          const keep =
            prev && prev.bookId === pos.bookId && prev.chapter === pos.chapter
              ? { verse: prev.verse, heading: prev.heading }
              : {};
          s.position = { ...keep, ...pos, at: typeof Date !== 'undefined' ? Date.now() : 0 };
        }),
      saveVerse: (bookId, chapter, verse, heading) =>
        set((s) => {
          const p = s.position;
          if (!p || p.bookId !== bookId || p.chapter !== chapter) return;
          if (p.verse === verse && p.heading === heading) return;
          p.verse = verse;
          p.heading = heading;
          p.at = Date.now();
        }),
      clear: () =>
        set((s) => {
          s.position = null;
        }),
    })),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => jsonStorage),
      partialize: (s) => s.position,
      merge: mergeField<ReadingPositionState, 'position'>('position', isRecord),
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.position = isValid(state.position) ? state.position : null;
          state.hydrated = true;
        }
      },
    },
  ),
);

export const getReadingPosition = () => useReadingPosition.getState().position;