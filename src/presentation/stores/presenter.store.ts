import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

/** Tailles du verset en mode Présenter (px), de A− à A+. */
export const PRESENT_SIZES = [22, 26, 30, 34, 40, 46] as const;

interface PresenterState {
  /** Rang dans `PRESENT_SIZES`, gardé d'une fois à l'autre (spec 50). */
  sizeIndex: number;
  smaller: () => void;
  larger: () => void;
}

export const usePresenter = create<PresenterState>()(
  persist(
    (set) => ({
      sizeIndex: 2,
      smaller: () => set((s) => ({ sizeIndex: Math.max(0, s.sizeIndex - 1) })),
      larger: () => set((s) => ({ sizeIndex: Math.min(PRESENT_SIZES.length - 1, s.sizeIndex + 1) })),
    }),
    {
      name: 'bym:presenter',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ sizeIndex: s.sizeIndex }),
    },
  ),
);
