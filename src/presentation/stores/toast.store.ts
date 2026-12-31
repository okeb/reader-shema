'use client';

import { create } from 'zustand';

/** Petit message de fin d'action (copié, note enregistrée, ajouté à l'étude…). */
export interface Toast {
  /** Change à chaque message : relance l'animation et le minuteur, même pour un texte identique. */
  id: number;
  message: string;
  /** Icône Hugeicons ; par défaut, une coche. */
  icon?: string;
}

interface ToastState {
  toast: Toast | null;
  show: (message: string, icon?: string) => void;
  hide: () => void;
}

let next = 1;

/** Un seul message à la fois : le nouveau remplace l'ancien. Non persisté. */
export const useToast = create<ToastState>()((set) => ({
  toast: null,
  show: (message, icon) => set({ toast: { id: next++, message, icon } }),
  hide: () => set({ toast: null }),
}));

/** Raccourci hors composant : `showToast('Verset copié')`. */
export function showToast(message: string, icon?: string): void {
  useToast.getState().show(message, icon);
}
