/**
 * Enchaînement dock ↔ feuille du bas (spec 57), commun à toutes les feuilles ouvertes depuis le
 * dock du téléphone : le dock descend d'abord, puis la feuille monte ; à la fermeture la feuille
 * glisse vers le bas (`BottomSheet` `onExited`), puis le dock remonte.
 *
 * Le dock écoute l'événement `bym:dock-away` (`detail: { open }`).
 */

/** Temps laissé au dock pour descendre avant que la feuille ne monte (ms) ; sa transition dure 300 ms. */
export const DOCK_OUT_MS = 220;

/** Fait descendre (`true`) ou remonter (`false`) le dock du téléphone. */
export function dockAway(away: boolean): void {
  window.dispatchEvent(new CustomEvent('bym:dock-away', { detail: { open: away } }));
}

/** Fait descendre le dock, puis appelle `open` une fois qu'il est parti. Renvoie l'id du minuteur. */
export function openAfterDock(open: () => void): number {
  dockAway(true);
  return window.setTimeout(open, DOCK_OUT_MS);
}
