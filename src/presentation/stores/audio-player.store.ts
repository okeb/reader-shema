import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AudioPlayerState {
  /** À la fin d'un chapitre lu à voix haute : enchaîner le suivant (vrai) ou s'arrêter. */
  continueNext: boolean;
  toggleContinue: () => void;
  /** Vitesse de lecture (spec 59), gardée d'une visite à l'autre. */
  rate: number;
  setRate: (rate: number) => void;
}

/** Vitesses proposées dans la feuille « Écoute » (spec 59). */
export const AUDIO_RATES = [0.75, 1, 1.25, 1.5] as const;

export const useAudioPlayer = create<AudioPlayerState>()(
  persist(
    (set) => ({
      continueNext: true,
      toggleContinue: () => set((s) => ({ continueNext: !s.continueNext })),
      rate: 1,
      setRate: (rate) => set({ rate }),
    }),
    {
      name: 'bym:audio',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ continueNext: s.continueNext, rate: s.rate }),
    },
  ),
);
