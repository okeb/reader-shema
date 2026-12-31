'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { isRecord, jsonStorage, mergeField } from './multi-key-storage';

const STORAGE_KEY = 'bym:quiz-hidden';

interface QuizHiddenState {
  /** Map `quizId → true` des questions masquées avec la croix (spec 54). */
  hidden: Record<string, boolean>;
  hide: (quizId: string) => void;
  /** Fait réapparaître toutes les questions (réglage « Questions en lisant » rallumé). */
  clear: () => void;
}

/** Questions en lisant masquées par le lecteur, chapitre par chapitre. */
export const useQuizHidden = create<QuizHiddenState>()(
  persist(
    immer((set) => ({
      hidden: {},
      hide: (quizId) =>
        set((s) => {
          s.hidden[quizId] = true;
        }),
      clear: () =>
        set((s) => {
          s.hidden = {};
        }),
    })),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => jsonStorage),
      partialize: (s) => s.hidden,
      merge: mergeField<QuizHiddenState, 'hidden'>('hidden', isRecord),
    },
  ),
);
