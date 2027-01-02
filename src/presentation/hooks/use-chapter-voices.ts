'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import type { ChapterVerse } from '@/src/domain/entities';
import { hasScenes, loadScenes, type ChapterScenes, type Source } from '@/src/shared/constants/chapter-scenes';
import { chapterVoices, type Voice, type VoicePassage } from '@/src/presentation/lib/chapter-voices';

export interface ActiveVoice {
  voice: Voice;
  index: number;
  passage: VoicePassage;
}

/** La voix arrêtée reste montée pendant le balayage, puis le texte simple revient en fondu (ms).
 * Doit couvrir le délai du dernier mot plus le fondu par mot (0,26 s, cf. CSS `voice-erase-out`). */
export const VOICE_ERASE_TOTAL_MS = 1000;

export interface ChapterVoices {
  scenes: ChapterScenes | undefined;
  /** Les sources du livre (spec 53) : à afficher en bas de l'onglet. */
  sources?: readonly Source[];
  voices: Voice[];
  active: ActiveVoice | null;
  /** Photo de la voix arrêtée : le trait des paroles s'efface encore, le texte simple n'est pas revenu. */
  exit: ActiveVoice | null;
  start: (id: string) => void;
  /** Passage suivant (1) ou précédent (-1), sans boucle. */
  move: (step: 1 | -1) => void;
  stop: () => void;
}

/** Personnages et scènes du chapitre (spec 53), et la voix colorée dans le texte, s'il y en a une. */
export function useChapterVoices(
  bookId: string,
  chapter: number,
  verses: ChapterVerse[] | undefined,
  versionId: string,
): ChapterVoices {
  const { data } = useQuery({
    queryKey: ['chapter-scenes', bookId],
    queryFn: () => loadScenes(bookId),
    enabled: hasScenes(bookId),
    staleTime: Infinity,
  });
  const scenes = data?.chapters[chapter];
  const voices = useMemo(() => chapterVoices(scenes, verses ?? [], versionId), [scenes, verses, versionId]);
  const [pick, setPick] = useState<{ id: string; index: number } | null>(null);
  const [exit, setExit] = useState<ActiveVoice | null>(null);

  useEffect(() => { setPick(null); setExit(null); }, [bookId, chapter, versionId]);

  const active = useMemo(() => {
    const voice = pick && voices.find((v) => v.id === pick.id);
    const passage = voice && voice.passages[pick.index];
    return voice && passage ? { voice, index: pick.index, passage } : null;
  }, [pick, voices]);
  // Dernière voix active (référence tenue à jour) : `stop` en prend une photo avant de couper.
  const activeRef = useRef<ActiveVoice | null>(null);
  useEffect(() => { activeRef.current = active; }, [active]);

  // Pendant l'effacement, la voix arrêtée reste montée (le texte simple ne revient qu'après), même
  // patron que la feuille d'infos qui poursuit sa sortie avant démontage.
  useEffect(() => {
    if (!exit) return;
    const t = window.setTimeout(() => setExit(null), VOICE_ERASE_TOTAL_MS);
    return () => window.clearTimeout(t);
  }, [exit]);

  const start = useCallback((id: string) => setPick({ id, index: 0 }), []);
  const stop = useCallback(() => {
    const last = activeRef.current;
    setPick(null);
    if (last) setExit(last);
  }, []);
  const move = useCallback(
    (step: 1 | -1) =>
      setPick((p) => {
        const count = p ? (voices.find((v) => v.id === p.id)?.passages.length ?? 0) : 0;
        const index = p ? p.index + step : 0;
        return p && index >= 0 && index < count ? { ...p, index } : p;
      }),
    [voices],
  );
  return { scenes, sources: data?.sources, voices, active, exit, start, move, stop };
}
