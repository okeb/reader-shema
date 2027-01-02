'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import {
  hasOriginLayer,
  READER_PREFS_DEFAULTS,
  type OriginLayers,
} from '@/src/shared/constants/reader-preferences';
import { dockAway } from '@/src/presentation/lib/dock-away';
import { useOriginWords, type OriginVerse } from './use-origin-words';

/** Téléphone : sous le point de rupture `md` de Tailwind, comme le reste de la refonte mobile. */
const PHONE_QUERY = '(max-width: 767px)';
/** Hauteur cachée par la barre du haut : un verset plus haut n'est pas « à l'écran ». */
const TOP_BAR = 80;
/** Temps pendant lequel le verset lu est tenu en place après un réglage du texte (ms). */
const SETTLE_MS = 400;
const NO_LAYERS: OriginLayers = { word: false, pron: false, num: false };

function useIsPhone(): boolean {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_QUERY);
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return phone;
}

/** Mot dont la fiche est ouverte : numéro du verset et rang du mot (-1 : le premier, une fois chargé). */
export interface OriginWordRef {
  verse: number;
  index: number;
}

/** Ce qu'il faut pour rouvrir la fiche après un retour depuis une fiche Strong (spec 31). */
export interface OriginResume {
  verse: number;
  index: number;
  single: boolean;
}

/**
 * Mots d'origine sous le texte, au téléphone (spec 55) : lignes choisies, verset annoté seul, fiche du
 * mot ouverte, données, et maintien du verset lu à l'écran quand l'affichage change de hauteur.
 */
export function useOriginDisplay({
  version,
  bookId,
  chapter,
  verseNumbers,
  available,
}: {
  version: string;
  bookId: string;
  chapter: number;
  /** Numéros des versets du chapitre affiché. */
  verseNumbers: number[];
  /** Lecture continue, sans vue parallèle, avec une version qui a ses Strong. */
  available: boolean;
}) {
  const phone = useIsPhone();
  const enabled = phone && available;
  const layers = useReaderPreferences((s) => s.originLayers) ?? NO_LAYERS;
  const lastLayers = useReaderPreferences((s) => s.originLastLayers) ?? READER_PREFS_DEFAULTS.originLastLayers;
  const setOriginLayers = useReaderPreferences((s) => s.setOriginLayers);
  const globalOn = enabled && hasOriginLayer(layers);

  const [single, setSingle] = useState<number | null>(null);
  const [word, setWord] = useState<OriginWordRef | null>(null);

  // Changement de passage : plus de verset annoté seul ni de fiche. Pas au montage, pour laisser
  // une reprise (retour d'une fiche Strong) rouvrir la fiche.
  const passage = `${bookId}:${chapter}`;
  const lastPassage = useRef(passage);
  useEffect(() => {
    if (lastPassage.current === passage) return;
    lastPassage.current = passage;
    setSingle(null);
    setWord(null);
  }, [passage]);

  const fetchVerses = useMemo(() => {
    if (!enabled) return [];
    if (globalOn) return verseNumbers;
    return [single, word?.verse].filter((n): n is number => n != null);
  }, [enabled, globalOn, verseNumbers, single, word?.verse]);

  const { byVerse, loading } = useOriginWords({ version, bookId, chapter, verses: fetchVerses, enabled });

  /** Lignes à afficher sous un verset, ou null s'il reste en texte simple. */
  const layersFor = useCallback(
    (n: number): OriginLayers | null => {
      if (!enabled || !byVerse[n]) return null;
      if (globalOn) return layers;
      if (n === single) return hasOriginLayer(layers) ? layers : lastLayers;
      return null;
    },
    [enabled, byVerse, globalOn, layers, single, lastLayers],
  );

  // Premier mot du verset une fois chargé (« α Grec » ouvre la fiche sur le premier mot).
  const verseData: OriginVerse | undefined = word ? byVerse[word.verse] : undefined;
  const wordIndex = word ? (word.index >= 0 ? word.index : 0) : -1;

  const openWord = useCallback((verse: number, index: number) => {
    setWord((cur) => {
      if (!cur) dockAway(true);
      return { verse, index };
    });
  }, []);

  const closeWord = useCallback(() => {
    setWord(null);
    setSingle(null);
  }, []);

  const startSingle = useCallback(
    (verse: number) => {
      setSingle(verse);
      openWord(verse, -1);
    },
    [openWord],
  );

  const showEverywhere = useCallback(() => {
    setOriginLayers(hasOriginLayer(layers) ? layers : lastLayers);
    setSingle(null);
  }, [layers, lastLayers, setOriginLayers]);

  const hideAll = useCallback(() => setOriginLayers(NO_LAYERS), [setOriginLayers]);

  const restore = useCallback(
    (r: OriginResume) => {
      if (r.single) setSingle(r.verse);
      openWord(r.verse, r.index);
    },
    [openWord],
  );

  // --- Garder le verset lu à l'écran ----------------------------------------------------------- //
  // On retient en continu le premier verset visible sous la barre du haut et sa position ; quand
  // l'affichage change de hauteur (lignes cochées, verset annoté, données arrivées, réglage du texte
  // modifié, spec 51), on le remet là.
  // Le repère ne change que si la page a vraiment défilé : sinon, régler le texte plusieurs fois de
  // suite passerait d'un verset à l'autre et la page dériverait.
  const anchor = useRef<{ n: string; top: number } | null>(null);
  const settling = useRef(0);
  const anchorShift = useCallback(() => {
    const a = anchor.current;
    const el = a && document.querySelector<HTMLElement>(`main [data-verse="${a.n}"]`);
    return a && el ? el.getBoundingClientRect().top - a.top : null;
  }, []);
  useEffect(() => {
    if (!phone) return;
    let frame = 0;
    anchor.current = null;
    const measure = () => {
      frame = 0;
      if (settling.current) return;
      const shift = anchorShift();
      if (shift !== null && Math.abs(shift) <= 2) return;
      const els = document.querySelectorAll<HTMLElement>('main [data-verse]');
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (r.bottom > TOP_BAR) {
          anchor.current = { n: el.dataset.verse ?? '', top: r.top };
          return;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [phone, bookId, chapter, anchorShift]);

  const textKey = useReaderPreferences((s) =>
    [
      s.fontSize,
      s.font,
      s.lineHeight,
      s.measure,
      s.layout,
      s.columns,
      s.crossRefsMode,
      s.audioVerseButton,
      s.revisionMarks,
    ].join(','),
  );
  const shownKey = `${globalOn ? `${layers.word}${layers.pron}${layers.num}` : 'off'}|${single ?? ''}|${Object.keys(byVerse).length}|${textKey}`;
  const lastShown = useRef({ shownKey, textKey });
  const stopSettling = useCallback(() => {
    cancelAnimationFrame(settling.current);
    settling.current = 0;
    document.documentElement.style.removeProperty('overflow-anchor');
  }, []);
  useLayoutEffect(() => {
    const last = lastShown.current;
    if (last.shownKey === shownKey) return;
    lastShown.current = { shownKey, textKey };
    if (!anchor.current) return;
    // Le navigateur a son propre ancrage, qui déplacerait la page après le nôtre : coupé entre-temps.
    stopSettling();
    document.documentElement.style.setProperty('overflow-anchor', 'none');
    const restore = () => {
      const shift = anchorShift();
      if (shift !== null && Math.abs(shift) > 1) {
        window.scrollBy({ top: shift, behavior: 'instant' as ScrollBehavior });
      }
    };
    restore();
    // Un réglage du texte peut finir de se poser un peu après (numéros animés, police chargée) : on
    // tient le verset en place ce temps-là. Sinon une image suffit, pour laisser défiler vers un mot.
    const until = last.textKey === textKey ? 0 : performance.now() + SETTLE_MS;
    const hold = () => {
      restore();
      if (performance.now() < until) settling.current = requestAnimationFrame(hold);
      else stopSettling();
    };
    settling.current = requestAnimationFrame(hold);
  }, [shownKey, textKey, anchorShift, stopSettling]);
  useEffect(() => stopSettling, [stopSettling]);

  // Le mot de la fiche reste visible au-dessus d'elle.
  useEffect(() => {
    if (!word || !verseData) return;
    const id = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        `main [data-verse="${word.verse}"] [data-origin-word="${wordIndex}"]`,
      );
      if (!el) return;
      const r = el.getBoundingClientRect();
      const limit = window.innerHeight * 0.38;
      if (r.top < TOP_BAR + 8 || r.bottom > limit) {
        window.scrollBy({ top: r.top - window.innerHeight * 0.2, behavior: 'smooth' });
      }
    });
    return () => cancelAnimationFrame(id);
  }, [word, wordIndex, verseData]);

  return {
    enabled,
    phone,
    layers,
    globalOn,
    byVerse,
    loading,
    layersFor,
    single,
    word,
    wordIndex,
    verseData,
    openWord,
    closeWord,
    startSingle,
    showEverywhere,
    hideAll,
    restore,
  };
}

export type OriginDisplay = ReturnType<typeof useOriginDisplay>;
