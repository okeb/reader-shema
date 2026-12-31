'use client';

import { useEffect } from 'react';

/**
 * Nombre de verrous actifs, partagé par toute la page. Plusieurs panneaux peuvent se superposer
 * (la feuille du bas et le verrou du lecteur, par exemple) et se fermer dans n'importe quel ordre :
 * le défilement ne revient que quand le dernier se lève. Avant, chaque verrou remettait l'état qu'il
 * avait trouvé en s'ouvrant ; fermés dans le désordre, le dernier remettait « hidden » et la page
 * ne défilait plus jusqu'au rechargement.
 */
let locks = 0;
/** Valeur de `overflow` de <body> avant le premier verrou, remise au dernier. */
let before = '';

function acquire() {
  if (locks === 0) {
    before = document.body.style.overflow === 'hidden' ? '' : document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  locks += 1;
}

function release() {
  locks = Math.max(0, locks - 1);
  if (locks === 0) document.body.style.overflow = before;
}

/**
 * Verrouille le défilement de <body> quand `lock` est vrai (panneaux/modales par-dessus le
 * lecteur), avec un compteur partagé : il se lève quand tous les panneaux sont fermés. Sans effet
 * côté serveur.
 */
export function useScrollLock(lock: boolean): void {
  useEffect(() => {
    if (!lock) return;
    acquire();
    return release;
  }, [lock]);
}
