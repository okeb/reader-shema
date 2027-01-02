'use client';

import { useAudioPlayer } from '@/src/presentation/stores/audio-player.store';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBookById } from '@/src/shared/constants/bible-books';
import { getAudioManifestChapter } from '@/src/infrastructure/api/bible-api';
import { resolveAudioUrl } from '@/src/presentation/lib/audio';

/** Verset consommable par le lecteur audio (mode read ou références). */
interface AudioVerseInput {
  number: number;
  audio?: string;
}

/** Une piste de la playlist : titre narré d'introduction ou verset. */
interface AudioTrack {
  kind: 'title' | 'verse';
  /** Numéro du verset, ou null pour la piste titre. */
  verseNumber: number | null;
  url: string;
}

export interface AudioReaderState {
  /** Vrai si une piste joue. */
  isPlaying: boolean;
  /** Vrai si une lecture est en cours, même en pause (lecteur flottant affiché). */
  isActive: boolean;
  /** Numéro du verset en cours (null si idle ou pendant la piste titre). */
  currentVerse: number | null;
  /** Part de la playlist lue (0 à 1), piste en cours comprise (spec 59). */
  progress: number;
  /** Au moins un verset du passage a de l'audio. */
  hasAudio: boolean;
  /** Lecture continue depuis le début (titre + versets). */
  playChapter: () => void;
  /** Lit un verset précis puis enchaîne les suivants (interrompt la lecture continue). */
  playVerse: (n: number) => void;
  /** Lit ces versets seulement, dans l'ordre du texte, puis s'arrête (sélection, spec 59). */
  playVerses: (ns: number[]) => void;
  /** Vrai pendant une lecture limitée à des versets choisis (`playVerses`). */
  limited: boolean;
  /** Play/pause de la piste courante (démarre le chapitre si idle). */
  toggle: () => void;
  /** Arrêt + reset (currentVerse = null). */
  stop: () => void;
  /** Verset suivant qui a de l'audio. */
  next: () => void;
  /** Verset précédent qui a de l'audio. */
  prev: () => void;
  /** Démarre la lecture continue dès que le passage suivant est chargé (enchaînement de chapitre). */
  playWhenReady: () => void;
}

export interface AudioReader extends AudioReaderState {
  /** Réf de l'unique élément <audio> à rendre une fois dans TReader. */
  audioRef: React.RefObject<HTMLAudioElement | null>;
}

interface UseAudioReaderOptions {
  /** Inclut la piste titre (`title.mp3`) en tête de lecture continue. défaut : true.
   *  Mis à false en mode références (pas de lecture continue de chapitre). */
  includeTitle?: boolean;
  /** Clé de réinitialisation : quand elle change, l'audio en cours est stoppé
   *  et la playlist reconstruite. Défaut : `${bookId}:${chapter}`. */
  resetKey?: string;
  /** Vrai tant que les versets du passage se chargent (retarde `playWhenReady`). */
  loading?: boolean;
  /** Appelé quand la dernière piste du passage se termine d'elle-même (pas sur `stop`). */
  onEnd?: () => void;
}

/**
 * Hook client, source unique de l'état audio (spec 37 §4.3). Pilote un unique
 * élément `<audio>` (rendu une fois par TReader via `audioRef`) sur une playlist
 * mémoïsée dérivée des versets + du manifest chapitre (best-effort, pour le titre).
 *
 * Désactivation gracieuse : un mp3 manquant (404) déclenche l'événement `error` →
 * on zappe la piste et on passe à la suivante (même logique que `ended`). À la fin
 * du dernier verset → `stop()` (pas de boucle).
 */
export function useAudioReader(
  verses: AudioVerseInput[],
  bookId: string,
  chapter: number,
  options: UseAudioReaderOptions = {},
): AudioReader {
  const { includeTitle = true, resetKey = `${bookId}:${chapter}`, loading = false, onEnd } = options;
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;
  // Lecture demandée pour le prochain passage chargé (enchaînement de chapitre).
  const pendingPlayRef = useRef(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const book = getBookById(bookId);
  const osis = book?.osis;

  // Versets audio du passage (ordre du tableau d'entrée).
  const audioVerses = useMemo(() => verses.filter((v) => v.audio), [verses]);
  const hasAudio = audioVerses.length > 0;

  // Manifest chapitre (best-effort) — uniquement pour connaître la piste titre.
  const manifestQ = useQuery({
    queryKey: ['bible', 'audio-manifest-chapter', osis ?? '', chapter],
    queryFn: () => getAudioManifestChapter(osis as string, chapter),
    enabled: hasAudio && includeTitle && !!osis && chapter > 0,
    staleTime: 1000 * 60 * 60, // 1 h
    retry: false,
  });

  // Playlist finale = [title?, v1, v2, …, vN].
  const playlist = useMemo<AudioTrack[]>(() => {
    if (!hasAudio || !osis) return [];
    const tracks: AudioTrack[] = audioVerses.map((v) => ({
      kind: 'verse',
      verseNumber: v.number,
      url: resolveAudioUrl(v.audio) as string,
    }));
    if (includeTitle && manifestQ.data?.title) {
      tracks.unshift({
        kind: 'title',
        verseNumber: null,
        url: resolveAudioUrl(`/audios/${osis}.${chapter}.title.mp3`) as string,
      });
    }
    return tracks;
  }, [hasAudio, osis, audioVerses, includeTitle, manifestQ.data, chapter]);

  // Refs miroirs pour les handlers d'événements (closures stables).
  const playlistRef = useRef(playlist);
  playlistRef.current = playlist;
  const indexRef = useRef<number | null>(currentIndex);
  indexRef.current = currentIndex;

  const currentVerse =
    currentIndex != null ? (playlist[currentIndex]?.verseNumber ?? null) : null;

  // Lecture limitée à des versets choisis (sélection) : les autres pistes sont sautées, et la
  // lecture s'arrête après le dernier, sans enchaîner le chapitre suivant.
  const onlyRef = useRef<Set<number> | null>(null);
  const [limited, setLimited] = useState(false);

  // --- Contrôles ---------------------------------------------------------------

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.removeAttribute('src');
      try {
        audio.load();
      } catch {
        /* no-op */
      }
    }
    indexRef.current = null;
    onlyRef.current = null;
    setLimited(false);
    setCurrentIndex(null);
    setIsPlaying(false);
  }, []);

  const playIndex = useCallback((index: number) => {
    const audio = audioRef.current;
    const list = playlistRef.current;
    if (!audio || !list[index]) return;
    indexRef.current = index;
    setCurrentIndex(index);
    audio.src = list[index].url;
    // Vitesse choisie (spec 59) : un nouveau `src` remet la vitesse à sa valeur par défaut.
    const rate = useAudioPlayer.getState().rate;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
    audio.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'NotAllowedError') setIsPlaying(false);
      /* Une erreur média (404, décodage) déclenche l'événement `error` qui zappe
         la piste. Un blocage d'autoplay éventuel se résout au prochain clic. */
    });
  }, []);

  const advance = useCallback(
    (dir: 1 | -1) => {
      const idx = indexRef.current;
      const list = playlistRef.current;
      if (idx == null) return;
      const only = onlyRef.current;
      let nxt = idx + dir;
      if (only) {
        while (nxt >= 0 && nxt < list.length && !(list[nxt].kind === 'verse' && only.has(list[nxt].verseNumber ?? -1))) {
          nxt += dir;
        }
        if (nxt < 0 || nxt >= list.length) {
          if (dir === 1) stop();
          return;
        }
      }
      if (nxt < 0 || nxt >= list.length) {
        stop();
        if (dir === 1) onEndRef.current?.();
        return;
      }
      playIndex(nxt);
    },
    [playIndex, stop],
  );

  const next = useCallback(() => advance(1), [advance]);
  const prev = useCallback(() => advance(-1), [advance]);

  const playChapter = useCallback(() => {
    if (playlistRef.current.length === 0) return;
    onlyRef.current = null;
    setLimited(false);
    playIndex(0);
  }, [playIndex]);

  const playVerse = useCallback(
    (n: number) => {
      const list = playlistRef.current;
      const idx = list.findIndex((t) => t.kind === 'verse' && t.verseNumber === n);
      if (idx < 0) return;
      onlyRef.current = null;
      setLimited(false);
      playIndex(idx);
    },
    [playIndex],
  );

  const playVerses = useCallback(
    (ns: number[]) => {
      const list = playlistRef.current;
      const only = new Set(ns);
      const idx = list.findIndex((t) => t.kind === 'verse' && only.has(t.verseNumber ?? -1));
      if (idx < 0) return;
      onlyRef.current = only;
      setLimited(true);
      playIndex(idx);
    },
    [playIndex],
  );

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (indexRef.current == null) {
      playChapter();
      return;
    }
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [playChapter]);

  // --- Événements de l'élément <audio> (branchés une fois) ---------------------

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => setIsPlaying(true);
    // Le navigateur émet « pause » juste avant « ended » : entre deux versets, la lecture continue.
    const onPause = () => {
      if (!audio.ended) setIsPlaying(false);
    };
    const onEnded = () => advance(1);
    const onError = () => advance(1); // mp3 manquant → on zappe et on avance.

    audio.addEventListener('play', onPlay);
    audio.addEventListener('playing', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);
    return () => {
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('playing', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, [advance]);

  // La vitesse change pendant la lecture : elle s'applique tout de suite.
  const rate = useAudioPlayer((st) => st.rate);
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.defaultPlaybackRate = rate;
    audio.playbackRate = rate;
  }, [rate]);

  // --- Réinitialisation au changement de passage / de carte active -------------

  useEffect(() => {
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  // Enchaînement : déclaré après la réinitialisation, pour jouer après son `stop()` quand le
  // chapitre suivant est déjà en cache. On attend les versets et le manifest (piste titre).
  const manifestPending = manifestQ.isFetching;
  useEffect(() => {
    if (!pendingPlayRef.current || loading || manifestPending) return;
    pendingPlayRef.current = false;
    if (playlist.length > 0) playIndex(0);
  }, [resetKey, loading, manifestPending, playlist, playIndex]);

  const playWhenReady = useCallback(() => {
    pendingPlayRef.current = true;
  }, []);

  return {
    audioRef,
    isPlaying,
    isActive: currentIndex != null,
    currentVerse,
    progress: currentIndex != null && playlist.length > 0 ? (currentIndex + 1) / playlist.length : 0,
    hasAudio,
    playChapter,
    playVerse,
    playVerses,
    limited,
    toggle,
    stop,
    next,
    prev,
    playWhenReady,
  };
}