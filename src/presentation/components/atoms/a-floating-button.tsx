'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

/**
 * Style « glass » thème-adaptatif pour un conteneur groupé, une pastille séparée ou un
 * dropdown/panneau flottant : sans bordure, teinte très légère (`--foreground` à 2 %) + flou
 * marqué (`backdrop-blur-2xl`). Porté de l'ancien `components/atoms/a-floating-button.tsx`.
 */
export const GLASS_PILL = 'glass bg-foreground/[0.02] backdrop-blur-2xl';

/**
 * Boutons de la barre du haut (spec 43) : en thème sombre, léger gris (le ton des pastilles du dock)
 * pour qu'ils se détachent du fond. Thème clair inchangé. À combiner après le style « glass ».
 */
export const TOPBAR_PILL_DARK = 'dark:bg-foreground/[0.08]';

/**
 * Surface de la barre de sélection de verset (et de ses menus) : toujours sombre et opaque, même
 * en mode clair, pour que l'outil se détache nettement du texte. La classe `dark` rebascule les
 * tokens du thème (`--foreground`, `--accent`…) sur leurs valeurs sombres pour ce sous-arbre ; à
 * combiner après `GLASS_PILL` via `cn` (le fond opaque remplace la teinte translucide).
 */
export const SELECTION_SURFACE = 'dark bg-[#1f1e1c] text-foreground';

/**
 * Bouton du dock sur deux lignes (barre de sélection de verset, dock du téléphone) : icône 22 px et
 * mot court dessous, boutons qui se partagent la largeur. Plats : le relief est porté par le
 * conteneur. Une seule source pour que les deux barres se ressemblent (spec 44).
 */
export const DOCK_ACTION_BTN =
  'flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-[14px] text-foreground transition-colors hover:bg-accent hover:text-primary';
/** Icône d'un bouton `DOCK_ACTION_BTN`. */
export const DOCK_ACTION_ICON = 'h-[22px] w-[22px]';
/** Libellé sous l'icône : 11 px, 10 px sous 360 px de large. */
export const DOCK_ACTION_LABEL = 'text-center font-sans text-[11px] font-medium leading-none max-[359px]:text-[10px]';
/** Conteneur de la barre (sombre, opaque, arrondi 22 px, sans bordure). À combiner avec `GLASS_PILL`. */
export const DOCK_BAR = `${SELECTION_SURFACE} w-[calc(100vw-1.5rem)] max-w-md overflow-visible rounded-[22px]`;
/**
 * Feuille du bas au style du dock (spec 57) : même surface, décollée des bords de 12 px comme le
 * dock, coins arrondis à 22 px. À passer en `className` de `BottomSheet`.
 */
export const DOCK_SHEET = `${SELECTION_SURFACE} mx-3 mb-[calc(env(safe-area-inset-bottom,0px)+12px)] max-h-[calc(88dvh-12px)] w-[calc(100%-1.5rem)] rounded-[22px] px-3 pb-4 shadow-lg`;
/** Pastille de choix au style du dock : ton plus clair, active en orange. */
export const DOCK_PILL = 'h-11 rounded-full px-4 text-sm font-medium transition-colors';
export const DOCK_PILL_IDLE = 'bg-foreground/[0.08] text-foreground hover:bg-primary/10 hover:text-primary';
export const DOCK_PILL_ACTIVE = 'bg-primary/10 font-semibold text-primary';
/**
 * Champ de saisie des fenêtres au style du dock (spec 62), l'idiome des tuiles du choix du livre
 * (spec 58) : 44 px de haut, coins 14 px, fond un ton plus clair, texte de saisie 16 px (sinon
 * iOS zoome à la mise au point), placeholder atténué, liseré orange à la mise au point.
 */
export const DOCK_FIELD =
  'h-11 w-full rounded-[14px] border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary';

/** Menu ouvert depuis la barre (« Plus », « Partager », « Carnet »). */
export const DOCK_MENU = `${SELECTION_SURFACE} flex w-44 flex-col gap-0.5 rounded-xl p-1`;
/** Élément d'un `DOCK_MENU`. */
export const DOCK_MENU_ITEM = 'flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm transition-colors hover:bg-accent';

/**
 * Style de base d'un élément du dock : bouton-icône plat (sans ombre ni bordure). Le relief est
 * porté par le conteneur du dock, façon dock macOS.
 */
export const FLOATING_BTN =
  'flex h-11 w-11 items-center justify-center rounded-xl text-foreground transition-colors hover:bg-primary/10 hover:text-primary';

export interface FloatingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const FloatingButton = React.forwardRef<HTMLButtonElement, FloatingButtonProps>(
  ({ className, active, type = 'button', ...props }, ref) => (
    <button
      ref={ref}
      type={type}
      className={cn(FLOATING_BTN, active && 'bg-primary/10 text-primary', className)}
      {...props}
    />
  ),
);
FloatingButton.displayName = 'FloatingButton';

export default FloatingButton;