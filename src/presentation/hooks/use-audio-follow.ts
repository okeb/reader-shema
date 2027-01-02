'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { collectSpokenWords, wordIndexAt, type SpokenWord } from '@/src/presentation/lib/audio-words';

/** Nom du surlignage CSS du texte déjà lu (`::highlight(verse-read)`, globals.scss). */
const HIGHLIGHT = 'verse-read';
const TICK_MS = 80;
/** Calme demandé après un défilement à la main avant que la vue ne suive de nouveau. */
const MANUAL_REST_MS = 1500;
/** Durée laissée à un défilement automatique doux avant d'en relancer un autre. */
const AUTO_SCROLL_MS = 900;
/** Zone de lecture à l'écran, entre la barre du haut et le dock avec le lecteur. */
const BAND_TOP = 96;
const BAND_BOTTOM = 160;

interface UseAudioFollowOptions {
  audioRef: RefObject<HTMLAudioElement | null>;
  /** Verset en cours, ou null (repos, titre narré). */
  verse: number | null;
  isPlaying: boolean;
  /** Identifiant de l'élément où chercher le verset (carte active) ; absent : toute la page. */
  scopeId?: string;
  /** La vue suit le verset lu (préférence « Suivre la lecture »). */
  follow: boolean;
  reduceMotion: boolean;
}

function paintRead(words: SpokenWord[], index: number) {
  if (typeof Highlight === 'undefined' || !CSS.highlights) return;
  // Un intervalle par nœud de texte : les lignes d'origine entre deux mots ne sont pas peintes.
  const ranges: Range[] = [];
  let last: Range | null = null;
  for (const w of words.slice(0, index + 1)) {
    if (last?.startContainer !== w.node) {
      last = document.createRange();
      last.setStart(w.node, w.start);
      ranges.push(last);
    }
    last.setEnd(w.node, w.end);
  }
  CSS.highlights.set(HIGHLIGHT, new Highlight(...ranges));
}

function clearRead() {
  if (typeof CSS !== 'undefined') CSS.highlights?.delete(HIGHLIGHT);
}

/**
 * Suit la lecture audio à l'écran (spec 37, phase 2) : peint le texte du verset au fil de la voix,
 * et fait défiler la page pour garder le verset lu en vue. Le défilement cède à la main du lecteur ;
 * il reprend avec `resume()`, ou de lui-même si le verset lu est à l'écran.
 */
export function useAudioFollow({ audioRef, verse, isPlaying, scopeId, follow, reduceMotion }: UseAudioFollowOptions) {
  const lastManual = useRef(-Infinity);
  const lastAuto = useRef(-Infinity);
  const yielded = useRef(false);
  const [away, setAway] = useState(false);

  useEffect(() => {
    const onManual = () => {
      lastManual.current = performance.now();
      yielded.current = true;
    };
    // Barre de défilement, clavier : tout défilement qui ne vient pas d'ici.
    const onScroll = () => {
      const now = performance.now();
      // Un long défilement automatique émet des événements jusqu'à son arrivée : il se prolonge.
      if (now - lastAuto.current <= AUTO_SCROLL_MS) {
        if (!yielded.current) lastAuto.current = now;
      } else onManual();
    };
    window.addEventListener('wheel', onManual, { passive: true });
    window.addEventListener('touchmove', onManual, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('wheel', onManual);
      window.removeEventListener('touchmove', onManual);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const findText = useCallback(
    () =>
      verse == null
        ? null
        : ((scopeId ? document.getElementById(scopeId) : document)?.querySelector(`[data-verse-text="${verse}"]`) ?? null),
    [verse, scopeId],
  );

  const scrollByAuto = useCallback(
    (top: number) => {
      if (Math.abs(top) < 24) return;
      lastAuto.current = performance.now();
      const still = reduceMotion || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top, behavior: still ? 'auto' : 'smooth' });
    },
    [reduceMotion],
  );

  /** Verset au milieu de la zone de lecture ; trop long, il commence en haut. */
  const center = useCallback(() => {
    const box = findText()?.getBoundingClientRect();
    if (!box) return;
    const room = window.innerHeight - BAND_TOP - BAND_BOTTOM;
    scrollByAuto(box.top - BAND_TOP - Math.max(0, (room - box.height) / 2));
  }, [findText, scrollByAuto]);

  /** Revient au verset lu et reprend le suivi. */
  const resume = useCallback(() => {
    yielded.current = false;
    setAway(false);
    center();
  }, [center]);

  useEffect(() => {
    if (verse == null) {
      clearRead();
      setAway(false);
      yielded.current = false;
      return;
    }

    const offScreen = () => {
      const box = findText()?.getBoundingClientRect();
      return box != null && (box.bottom < BAND_TOP || box.top > window.innerHeight - BAND_BOTTOM);
    };
    if (!offScreen() && performance.now() - lastManual.current > MANUAL_REST_MS) yielded.current = false;
    if (isPlaying && follow && !yielded.current) center();

    let painted = '';
    const tick = () => {
      // Suivi désactivé : la référence du lecteur ramène quand même au verset lu.
      setAway((!follow || yielded.current) && offScreen());
      const audio = audioRef.current;
      const root = findText();
      if (!audio || !root) return;
      // Relu à chaque fois : la version ou les mots d'origine peuvent changer pendant l'écoute.
      const words = collectSpokenWords(root);
      const part = audio.duration > 0 ? audio.currentTime / audio.duration : 0;
      const index = wordIndexAt(words, part);
      if (index < 0) return;
      const word = words[index];
      const key = `${index}:${words[words.length - 1].until}`;
      if (key !== painted || !CSS.highlights?.has(HIGHLIGHT)) {
        painted = key;
        paintRead(words, index);
      }
      // Verset plus haut que l'écran : la vue avance avec le mot lu.
      if (!isPlaying || !follow || yielded.current || performance.now() - lastAuto.current < AUTO_SCROLL_MS) return;
      const range = document.createRange();
      range.setStart(word.node, word.start);
      range.setEnd(word.node, word.end);
      const box = range.getBoundingClientRect();
      if (box.top < BAND_TOP || box.bottom > window.innerHeight - BAND_BOTTOM) {
        scrollByAuto(box.top - window.innerHeight * 0.35);
      }
    };
    tick();
    const timer = window.setInterval(tick, TICK_MS);
    return () => window.clearInterval(timer);
  }, [audioRef, verse, isPlaying, follow, findText, scrollByAuto, center]);

  useEffect(() => clearRead, []);

  return { away, resume };
}
