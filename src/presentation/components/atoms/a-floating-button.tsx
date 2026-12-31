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
 * Surface de la barre de sélection de verset (et de ses menus) : toujours sombre et opaque, même
 * en mode clair, pour que l'outil se détache nettement du texte. La classe `dark` rebascule les
 * tokens du thème (`--foreground`, `--accent`…) sur leurs valeurs sombres pour ce sous-arbre ; à
 * combiner après `GLASS_PILL` via `cn` (le fond opaque remplace la teinte translucide).
 */
export const SELECTION_SURFACE = 'dark border border-white/[8%] bg-[#1f1e1c] text-foreground';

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
/** Conteneur de la barre (sombre, opaque, arrondi 22 px). À combiner avec `GLASS_PILL`. */
export const DOCK_BAR = `${SELECTION_SURFACE} w-[calc(100vw-1.5rem)] max-w-md overflow-visible rounded-[22px]`;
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