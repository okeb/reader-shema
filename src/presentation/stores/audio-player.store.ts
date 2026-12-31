import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

interface AudioPlayerState {
  /** À la fin d'un chapitre lu à voix haute : enchaîner le suivant (vrai) ou s'arrêter. */
  continueNext: boolean;
  toggleContinue: () => void;
}

export const useAudioPlayer = create<AudioPlayerState>()(
  persist(
    (set) => ({
      continueNext: true,
      toggleContinue: () => set((s) => ({ continueNext: !s.continueNext })),
    }),
    {
      name: 'bym:audio',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ continueNext: s.continueNext }),
    },
  ),
);
