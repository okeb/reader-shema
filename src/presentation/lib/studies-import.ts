'use client';

import { useBookmarks } from '@/src/presentation/stores/bookmarks.store';
import { useFavorites } from '@/src/presentation/stores/favorites.store';
import { useStudies } from '@/src/presentation/stores/studies.store';

/**
 * Reprise des anciens signets et favoris en études (spec 56). Elle tourne dès que les trois stores
 * sont chargés, puis à chaque arrivée d'anciennes données : un appareil resté sur l'ancienne
 * version peut encore en publier, et elles rejoignent alors les études. Les éléments déjà repris
 * sont marqués : aucun doublon.
 */
export function attachStudiesImport(): () => void {
  const run = () => {
    const b = useBookmarks.getState();
    const f = useFavorites.getState();
    const s = useStudies.getState();
    if (!b.hydrated || !f.hydrated || !s.hydrated) return;
    s.runImport({ groups: b.groups, bookmarks: b.bookmarks, favorites: f.favorites });
    // L'étude « Favoris » existe toujours (sauf si le lecteur l'a supprimée) : on peut y ranger un verset.
    useStudies.getState().ensureFavorites();
  };
  const unsubs = [
    useBookmarks.subscribe((st, prev) => {
      if (st.bookmarks !== prev.bookmarks || st.groups !== prev.groups || st.hydrated !== prev.hydrated) run();
    }),
    useFavorites.subscribe((st, prev) => {
      if (st.favorites !== prev.favorites || st.hydrated !== prev.hydrated) run();
    }),
    useStudies.subscribe((st, prev) => {
      if (st.hydrated !== prev.hydrated) run();
    }),
  ];
  run();
  return () => unsubs.forEach((u) => u());
}
