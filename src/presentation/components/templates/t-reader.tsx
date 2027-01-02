'use client';

import { showToast } from '@/src/presentation/stores/toast.store';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useLocale } from 'next-intl';
import { cn } from '@/lib/utils';

import { BIBLE_BOOKS, getBookById } from '@/src/shared/constants/bible-books';
import { isSelectableId } from '@/src/shared/constants/bible-versions';
import { getQuizzes } from '@/src/shared/constants/quiz';
import {
  clampFontSize,
  lineHeightValue,
} from '@/src/shared/constants/reader-preferences';

import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import { useActiveVersion } from '@/src/presentation/stores/active-version.store';
import { useReadingPosition } from '@/src/presentation/stores/reading-position.store';
import { useStrongResume } from '@/src/presentation/stores/strong-resume.store';
import { useNavigationHistory } from '@/src/presentation/stores/navigation-history.store';
import { useStudies } from '@/src/presentation/stores/studies.store';
import { useAnnotations } from '@/src/presentation/stores/annotations.store';
import { useQuizSeen } from '@/src/presentation/stores/quiz-seen.store';

import { useReaderData } from '@/src/presentation/hooks/use-reader-data';
import { useAudioReader } from '@/src/presentation/hooks/use-audio-reader';
import { useAudioFollow } from '@/src/presentation/hooks/use-audio-follow';
import { useAudioPlayer } from '@/src/presentation/stores/audio-player.store';
import { AudioPlayer } from '@/src/presentation/components/molecules/m-audio-player';
import { ListenSheet } from '@/src/presentation/components/molecules/m-listen-sheet';
import type { DockPlayer } from '@/src/presentation/components/molecules/m-dock-player';
import { useReaderShortcuts } from '@/src/presentation/hooks/use-reader-shortcuts';
import { useVerseSelection } from '@/src/presentation/hooks/use-verse-selection';
import { usePhoneLayout } from '@/src/presentation/hooks/use-phone-layout';
import { useCoarsePointer } from '@/src/presentation/hooks/use-coarse-pointer';
import { useChapterSwipe } from '@/src/presentation/hooks/use-chapter-swipe';
import { useThemeCycle } from '@/src/presentation/hooks/use-theme-cycle';
import { useBookCrossRefs } from '@/src/presentation/hooks/use-book-cross-refs';
import { useChapterRevisions } from '@/src/presentation/hooks/use-chapter-revisions';
import { useStrongData } from '@/src/presentation/hooks/use-strong-data';
import { useVerseActions } from '@/src/presentation/hooks/use-verse-actions';
import { useHoverCluster } from '@/src/presentation/hooks/use-hover-cluster';
import { useScrollLock } from '@/src/presentation/hooks/use-scroll-lock';
import { useChapterVoices } from '@/src/presentation/hooks/use-chapter-voices';
import { useFindQuestion } from '@/src/presentation/hooks/use-find-question';
import {
  firstVisibleVerse,
  nextChapterOf,
  prevChapterOf,
  type ChapterRef,
  type ReaderMode,
} from '@/src/presentation/lib/reader-helpers';
import { COLUMN_WRAP, contentMaxClass } from '@/src/presentation/lib/reader-layout';
import type { CrossRef } from '@/src/presentation/lib/cross-refs-format';
import type { Note, VerseRef, BookmarkVerse, StrongOccurrence, DatedTextRevision } from '@/src/domain/entities';
import type { VerseActionsBundle } from '@/src/presentation/components/molecules/m-verse-actions';

import { ReaderTopbar } from '@/src/presentation/components/organisms/o-reader-topbar';
import { OParallelReader } from '@/src/presentation/components/organisms/o-parallel-reader';
import { ReaderContent } from '@/src/presentation/components/organisms/o-reader-content';
import { OBibleReaderSkeleton } from '@/src/presentation/components/organisms/o-bible-reader-skeleton';
import { VerseCard } from '@/src/presentation/components/molecules/m-verse-card';
import { FindQuestionBar } from '@/src/presentation/components/molecules/m-find-question-bar';
import { ChapterInfoSheet } from '@/src/presentation/components/molecules/m-chapter-info-sheet';
import { VoiceBar } from '@/src/presentation/components/molecules/m-voice-bar';
import { ReaderDock } from '@/src/presentation/components/molecules/m-reader-dock';
import { TextSettingsSheet } from '@/src/presentation/components/organisms/o-text-settings-sheet';
import { OriginWordSheet } from '@/src/presentation/components/organisms/o-origin-word-sheet';
import { useOriginDisplay } from '@/src/presentation/hooks/use-origin-display';
import { dockAway, openAfterDock } from '@/src/presentation/lib/dock-away';
import { VerseCompare } from '@/src/presentation/components/molecules/m-verse-compare';
import { StudyPicker } from '@/src/presentation/components/molecules/m-study-picker';
import { FocusControl } from '@/src/presentation/components/molecules/m-focus-control';
import { ShortcutsHelp } from '@/src/presentation/components/molecules/m-shortcuts-help';
import { StrongPanel } from '@/src/presentation/components/molecules/m-strong-panel';
import { StrongConcordance } from '@/src/presentation/components/molecules/m-strong-concordance';
import { CrossRefs } from '@/src/presentation/components/molecules/m-cross-refs';
import { VerseRevision } from '@/src/presentation/components/molecules/m-verse-revision';
import { HistoryPanel } from '@/src/presentation/components/molecules/m-history-panel';
import { NotebookSheet, type NotebookTarget } from '@/src/presentation/components/organisms/o-notebook-sheet';
import { StudyPresenter } from '@/src/presentation/components/organisms/o-study-presenter';
import type { StudyVerse } from '@/src/domain/entities/study.entity';
import { NoteViewer } from '@/src/presentation/components/molecules/m-note-viewer';
import { NoteEditor } from '@/src/presentation/components/molecules/m-note-editor';

export interface TReaderProps {
  mode: ReaderMode;
  bookId: string;
  chapter: number;
  /** Slugs "livre/chap/selection" (mode refs). */
  refs: string[];
  /** Sélection issue de l'URL `?v=` (mode read), ex. "16" ou "16-18". */
  highlight?: string;
  /** Vrai si l'URL contenait une cible explicite (livre/chap/refs/v) — désactive l'auto-reprise. */
  explicitTarget: boolean;
  /** Version imposée par l'URL `?version=` (appliquée une fois, non persistée). */
  initialVersionId?: string;
  /** `?carnet=` — ouvre le carnet au montage : un onglet (`etudes`, `surlignes`, `notes`) ou une étude. */
  openCarnetOnMount?: string;
}

/**
 * Template orchestrateur du lecteur — décomposition du god-component `o-bible-reader.tsx`.
 *
 * Source de vérité : l'URL (`app/[locale]/read/page.tsx` parse `livre`/`chap`/`refs`/`v`/`version`
 * et passe le résultat en props). La navigation réécrit l'URL via `router.replace` ; la page
 * serveur re-rend alors avec les nouvelles props, et les hooks CQRS se rafraîchissent.
 *
 * Phase 5 : favoris / signets / notes / surlignage branchés. Le cluster d'actions de verset
 * (desktop hover via `useHoverCluster` + tactile via le dock en mode cluster), les panneaux
 * Signets et Notes (coin gauche), l'éditeur/lecteur de note plein écran, et le verrouillage du
 * défilement sous un overlay (tactile) sont câblés.
 */
/** Temps (ms) pendant lequel le lecteur montre « Écoute arrêtée » avant de se refermer. */
const STOP_SHOWN_MS = 700;

export function TReader({
  mode,
  bookId,
  chapter,
  refs,
  highlight,
  explicitTarget,
  initialVersionId,
  openCarnetOnMount,
}: TReaderProps) {
  const router = useRouter();
  const locale = useLocale();

  const prefs = useReaderPreferences();
  const { primary, primaryId, compare, hydrated: versionHydrated, setPrimary } = useActiveVersion();
  const { position, hydrated: posHydrated, save, saveVerse } = useReadingPosition();
  const { history, push, remove: removeHistoryEntry, clear: clearHistory } = useNavigationHistory();
  const studies = useStudies();
  const annotations = useAnnotations();
  const selection = useVerseSelection();
  const coarse = useCoarsePointer();
  const phone = usePhoneLayout();
  const { cycleTheme } = useThemeCycle();

  const [infoOpen, setInfoOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  // Feuille « Écoute » du téléphone (spec 59), ouverte depuis l'étage lecteur du dock.
  const [listenOpen, setListenOpen] = useState(false);
  // Feuille « Texte et affichage » du téléphone (spec 51).
  const [textSettingsOpen, setTextSettingsOpen] = useState(false);
  const [strongsOpen, setStrongsOpen] = useState(false);
  // Token Strong à réactiver au montage (reprise après retour d'une fiche /strong/[code]). Spec 29.
  const [resumeActiveToken, setResumeActiveToken] = useState<{ verseId: string; strongCode: string } | null>(null);
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  // Renvois d'un verset source ouverts en pop (mode read). Null = pop fermé.
  const [refsTarget, setRefsTarget] = useState<{ verse: number; refs: CrossRef[] } | null>(null);
  // Avant/après d'un verset révisé récemment ouvert en pop (spec 41). Null = pop fermé.
  const [revisionTarget, setRevisionTarget] = useState<{ verse: number; revisions: DatedTextRevision[] } | null>(
    null,
  );

  // --- Panneaux Signets / Notes + éditeur & lecteur de note (Phase 5) ------------
  // Carnet (spec 48) : études, surlignés, notes. Remplace les panneaux Signets, Mes notes, Favoris.
  const [carnet, setCarnet] = useState<NotebookTarget | null>(null);
  // Étude présentée en plein écran (spec 50).
  const [presenting, setPresenting] = useState<string | null>(null);
  // Une note modifiée depuis le carnet y ramène à la fermeture de l'éditeur.
  // Après l'éditeur ouvert depuis le carnet, le carnet revient là où il était (spec 48, 49).
  const noteFromCarnetRef = useRef<NotebookTarget | null>(null);
  const [historyPanelOpen, setHistoryPanelOpen] = useState(false);
  // Reflets synchrones des deux feuilles (lus dans les callbacks, sans dépendance d'effet).
  const historyOpenRef = useRef(false);
  historyOpenRef.current = historyPanelOpen;
  const carnetOpenRef = useRef(false);
  carnetOpenRef.current = carnet != null;
  // Une feuille prend la place d'une autre (carnet → historique ou l'inverse) : la sortie de la
  // première ne doit pas remonter le dock, la seconde a besoin qu'il reste caché.
  const sheetHandoffRef = useRef(false);
  // Le carnet cède sa place à l'historique : à la sortie du carnet, la feuille historique monte.
  const historyFromCarnetRef = useRef(false);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  // Éditeur de note plein écran : verset ancre + versets à associer + note éditée (ou nouvelle).
  const [noteEditor, setNoteEditor] = useState<{
    anchorVerse: VerseRef;
    initialVerses: VerseRef[];
    initialNoteId: string | null;
  } | null>(null);
  // Lecteur de note (lecture seule) : verset ancre + notes à afficher.
  // `selectionVerses` n'est fourni que pour le flux « action Note de la sélection »
  // (spec 34) : il active l'index/état vide + bouton « Créer ». Les flux marge (spec 24)
  // ne le fournissent pas → comportement inchangé (liste+détail inline, pas de création).
  const [noteViewer, setNoteViewer] = useState<{
    anchorVerse: VerseRef;
    notes: Note[];
    activeNoteId: string | null;
    selectionVerses?: VerseRef[];
  } | null>(null);

  const highlightRef = useRef<HTMLElement | null>(null);
  const mainRef = useRef<HTMLElement | null>(null);
  const appliedVersionRef = useRef(false);
  const resumedRef = useRef(false);
  const strongResumeRef = useRef(false);
  // Fiche d'un mot d'origine à rouvrir au retour d'une fiche Strong (spec 55), appliquée plus bas.
  const originRestoreRef = useRef<{ verse: number; index: number; single: boolean } | null>(null);
  const bookmarksOpenedRef = useRef(false);

  // --- Navigation ------------------------------------------------------------- @nolint

  const navigate = useCallback(
    (nextBookId: string, nextChapter: number) => {
      router.replace(`/${locale}/read?livre=${nextBookId}&chap=${nextChapter}`);
    },
    [router, locale],
  );

  const book = getBookById(bookId);
  const nextChapter = useMemo(() => nextChapterOf(BIBLE_BOOKS, bookId, chapter), [bookId, chapter]);
  const prevChapter = useMemo(() => prevChapterOf(BIBLE_BOOKS, bookId, chapter), [bookId, chapter]);
  const canPrev = prevChapter != null;
  const canNext = nextChapter != null;

  const goChapter = useCallback((to: ChapterRef) => navigate(to.bookId, to.chapter), [navigate]);
  const goPrev = useCallback(() => {
    if (prevChapter) goChapter(prevChapter);
  }, [prevChapter, goChapter]);
  const goNext = useCallback(() => {
    if (nextChapter) goChapter(nextChapter);
  }, [nextChapter, goChapter]);

  const cycleLayout = useCallback(() => {
    const order = ['flowing', 'verses', 'plain'] as const;
    const idx = order.indexOf(prefs.layout);
    prefs.setLayout(order[(idx + 1) % order.length]);
  }, [prefs]);

  const biggerText = useCallback(() => prefs.setFontSize(clampFontSize(prefs.fontSize + 1)), [prefs]);
  const smallerText = useCallback(() => prefs.setFontSize(clampFontSize(prefs.fontSize - 1)), [prefs]);

  // --- Données ---------------------------------------------------------------- @nolint

  const { verses, cards, loading, error, bookInfo } = useReaderData({
    mode,
    version: primaryId,
    bookId,
    chapter,
    refs,
  });

  // --- Audio (spec 37) — lecteur unifié read / références -------------------- @nolint
  // Un unique élément <audio> pilote les deux modes. En mode « read » la playlist
  // couvre le chapitre (+ titre) ; en mode « références » elle se limite aux versets
  // audio de la carte active (pas de titre, pas de saut vers une autre carte).
  const activeCard = mode === 'refs' ? (cards?.find((c) => c.id === activeCardId) ?? null) : null;
  const continueNext = useAudioPlayer((s) => s.continueNext);
  const toggleContinue = useAudioPlayer((s) => s.toggleContinue);
  const audio = useAudioReader(
    mode === 'read' ? verses ?? [] : activeCard?.verses ?? [],
    mode === 'read' ? bookId : (activeCard?.bookId ?? bookId),
    mode === 'read' ? chapter : (activeCard?.chapter ?? 0),
    {
      includeTitle: mode === 'read',
      resetKey:
        mode === 'read'
          ? `read:${bookId}:${chapter}`
          : activeCard
            ? `card:${activeCard.id}`
            : 'refs:none',
      loading,
      // Fin du chapitre lu : enchaîner le suivant si c'est le choix du lecteur (mode lecture seul).
      onEnd: () => {
        if (mode !== 'read' || !continueNext || !nextChapter) return;
        audio.playWhenReady();
        goNext();
      },
    },
  );

  // Lecteur dans le dock du téléphone (spec 59).
  const audioTitle =
    mode === 'read'
      ? `${book?.name ?? ''} ${chapter}`
      : activeCard
        ? `${getBookById(activeCard.bookId ?? '')?.name ?? ''} ${activeCard.chapter ?? ''}`
        : '';
  const nextAudioLabel =
    mode === 'read' && nextChapter ? `${getBookById(nextChapter.bookId)?.name ?? ''} ${nextChapter.chapter}` : null;
  const dockPlayer: DockPlayer | null = audio.isActive
    ? {
        title: audioTitle,
        verse: audio.currentVerse,
        isPlaying: audio.isPlaying,
        progress: audio.progress,
        after: nextAudioLabel ? (continueNext ? `Puis ${nextAudioLabel}` : 'Fin du chapitre') : null,
        onToggle: audio.toggle,
        onOpen: () => openAfterDock(() => setListenOpen(true)),
      }
    : null;
  // « Arrêter » : le son coupe tout de suite, le lecteur montre l'arrêt un instant, puis se referme.
  const [stopping, setStopping] = useState(false);
  const stopTimer = useRef<number | undefined>(undefined);
  const stopListening = () => {
    if (stopping) return;
    audio.audioRef.current?.pause();
    setStopping(true);
    stopTimer.current = window.setTimeout(audio.stop, STOP_SHOWN_MS);
  };
  // L'écoute s'arrête (fin, arrêt, changement de passage) : la feuille se ferme.
  useEffect(() => {
    if (!audio.isActive) {
      setListenOpen(false);
      setStopping(false);
    }
    return () => window.clearTimeout(stopTimer.current);
  }, [audio.isActive]);

  // Renvois bibliques du livre courant (mode read seulement — chargement à la demande, cache 1h).
  const crossRefs = useBookCrossRefs(bookId, chapter, mode === 'read');

  // Versets révisés récemment (spec 41) : BYM seule, lecture continue, réglage ≠ « Jamais ».
  const chapterRevisions = useChapterRevisions(
    primaryId,
    book?.osis,
    chapter,
    mode === 'read' && !compare && primaryId === 'bym' && prefs.revisionMarks !== 'never',
  );

  // Données Strong des versets sélectionnés + concordance d'un token (Phase 4).
  const { strongsLoading, strongsView, strongsCount, concordance, openConcordance, closeConcordance } =
    useStrongData({
      strongsOpen,
      setStrongsOpen,
      selection,
      cards: cards ?? [],
      mode,
      version: primaryId,
    });

  // Actions sur la sélection (copier, études, surlignage, note) + valeurs dérivées partagées
  // par le rendu (`selectionData`, `bmIdFor`, `studyColorOf`) et le panneau Strong.
  const bookName = book?.name ?? bookId;
  const verseActions = useVerseActions({
    mode,
    cards: cards ?? [],
    verses: verses ?? [],
    bookId,
    chapter,
    bookName,
    version: primaryId,
    selection,
    studies,
    annotations,
  });
  const { selectionData, studyColorOf, bmIdFor } = verseActions;

  // Feuilles « Comparer » et « Étude » du panneau du verset (spec 47) : le dock s'efface d'abord.
  const [compareOpen, setCompareOpen] = useState(false);
  const [studyPickerOpen, setStudyPickerOpen] = useState(false);

  // Cluster d'actions au survol prolongé (vue paragraphe / ligne, desktop).
  const hover = useHoverCluster(selection.isSelected);

  // --- Surlignage `?v=` -------------------------------------------------------- @nolint

  const { highlightSet, highlightFirst } = useMemo(() => {
    const set = new Set<number>();
    let first: number | null = null;
    if (mode === 'read' && highlight) {
      for (const part of highlight.split(',')) {
        const range = part.match(/^(\d+)(?:-(\d+))?$/);
        if (!range) continue;
        const a = Number.parseInt(range[1], 10);
        const b = range[2] ? Number.parseInt(range[2], 10) : a;
        for (let n = a; n <= b; n++) {
          set.add(n);
          if (first === null || n < first) first = n;
        }
      }
    }
    return { highlightSet: set, highlightFirst: first };
  }, [mode, highlight]);

  // --- Exclusivité des panneaux + verrouillage tactile -------------------------

  // Tactile : tant qu'un overlay plein écran est ouvert, on verrouille le défilement du document.
  // Sans ça, sur iOS le geste tactile « traverse » l'overlay et défile l'arrière-plan au lieu de la
  // liste interne (cf. useScrollLock). Sur desktop, les panneaux coexistent avec la lecture → pas
  // de verrou.
  const anyOverlayOpen =
    strongsOpen || historyPanelOpen || noteEditor != null || refsTarget != null ||
    revisionTarget != null;
  useScrollLock(coarse && anyOverlayOpen);

  // Les panneaux droit (Strong) et gauche (Signets / Notes / Historique) s'excluent mutuellement.
  const toggleStrongs = useCallback(() => {
    setStrongsOpen((v) => {
      const next = !v;
      if (next) {
        setHistoryPanelOpen(false);
      }
      return next;
    });
  }, []);
  // Ouvre le carnet (le dock du téléphone s'efface d'abord). Raccourcis : B (études), N (notes).
  // Historique ouvert : il cède sa place — sa sortie ne doit pas remonter le dock.
  const openCarnet = useCallback((target: NotebookTarget) => {
    setStrongsOpen(false);
    if (historyOpenRef.current) {
      sheetHandoffRef.current = true;
      setHistoryPanelOpen(false);
    }
    openAfterDock(() => setCarnet(target));
  }, []);
  const toggleBookmarkPanel = useCallback(() => openCarnet({ tab: 'etudes' }), [openCarnet]);
  const toggleNotesPanel = useCallback(() => openCarnet({ tab: 'notes' }), [openCarnet]);
  // Ouvre l'historique en feuille au style du dock (spec 64, rituel du dock) ; le referme s'il est
  // ouvert (touche H). Carnet ouvert : le carnet se referme d'abord, la feuille monte ensuite.
  const toggleHistoryPanel = useCallback(() => {
    if (historyOpenRef.current) {
      setHistoryPanelOpen(false);
      return;
    }
    setStrongsOpen(false);
    if (carnetOpenRef.current) {
      historyFromCarnetRef.current = true;
      setCarnet(null);
      return;
    }
    openAfterDock(() => setHistoryPanelOpen(true));
  }, []);

  // --- Effets ----------------------------------------------------------------- @nolint

  // `?version=` non persistée : appliquée une fois après hydratation (pour ne pas être écrasée
  // par la valeur localStorage lue par StoreHydrationProvider).
  useEffect(() => {
    if (appliedVersionRef.current || !initialVersionId || !isSelectableId(initialVersionId)) return;
    if (!versionHydrated) return;
    appliedVersionRef.current = true;
    setPrimary(initialVersionId, { persist: false });
  }, [initialVersionId, versionHydrated, setPrimary]);

  // Auto-reprise de la dernière position (uniquement si aucune cible explicite dans l'URL).
  useEffect(() => {
    if (mode !== 'read' || explicitTarget || resumedRef.current) return;
    if (!posHydrated || !position) return;
    const target = getBookById(position.bookId);
    if (!target) return;
    resumedRef.current = true;
    if (position.bookId !== bookId || position.chapter !== chapter) {
      navigate(position.bookId, position.chapter);
    }
  }, [mode, explicitTarget, posHydrated, position, bookId, chapter, navigate]);

  // Scroll vers le premier verset surligné (`?v=`).
  useEffect(() => {
    if (highlightFirst == null || loading) return;
    const id = window.requestAnimationFrame(() => {
      highlightRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [highlightFirst, loading, verses]);

  // Persistance de la position + historique de navigation (mode read, chapitre chargé).
  useEffect(() => {
    if (mode !== 'read' || !verses || verses.length === 0) return;
    const b = getBookById(bookId);
    if (!b) return;
    const reference = `${b.name} ${chapter}`;
    save({ bookId, chapter, reference });
    push({
      version: primaryId,
      bookId,
      chapter,
      reference,
      // URL non localisée — l'écran d'accueil utilise `Link`/`useRouter` de `@/i18n/routing` qui
      // préfixe automatiquement la locale. Stocker `/read?…` (sans `/${locale}/`) garde la cohérence
      // avec les autres liens de la home et évite un double préfixe.
      url: `/read?livre=${bookId}&chap=${chapter}`,
    });
  }, [mode, verses, bookId, chapter, primaryId, locale, save, push]);

  // Verset lu (spec 56) : le premier verset visible, noté au fil du défilement, pour que
  // « Reprendre » rouvre le chapitre à cet endroit, avec l'intertitre de sa section.
  useEffect(() => {
    if (mode !== 'read' || !verses || verses.length === 0) return;
    let timer: number | undefined;
    const note = () => {
      timer = undefined;
      const n = firstVisibleVerse();
      if (n == null) return;
      let heading: string | undefined;
      for (const v of verses) {
        if (v.number > n) break;
        if (v.titre) heading = v.titre;
      }
      saveVerse(bookId, chapter, n, heading);
    };
    const onScroll = () => {
      if (timer === undefined) timer = window.setTimeout(note, 600);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [mode, verses, bookId, chapter, saveVerse]);

  // Le texte remonte si le panneau du verset (téléphone) cache le verset touché (spec 47).
  useEffect(() => {
    if (!coarse || mode !== 'read' || !selection.anchorId) return;
    const n = selection.anchorId.split(':').pop();
    const id = window.setTimeout(() => {
      const verseEl = document.querySelector<HTMLElement>(`[data-verse="${n}"]`);
      const panel = document.querySelector<HTMLElement>('[data-verse-panel]');
      if (!verseEl || !panel) return;
      const overlap = verseEl.getBoundingClientRect().bottom - (panel.getBoundingClientRect().top - 16);
      if (overlap > 0) window.scrollBy({ top: overlap, behavior: prefs.reduceMotion ? 'auto' : 'smooth' });
    }, 320);
    return () => window.clearTimeout(id);
  }, [coarse, mode, selection.anchorId, prefs.reduceMotion]);

  // Vide la sélection quand on change de passage.
  useEffect(() => {
    selection.clear();
    setActiveCardId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId, chapter, mode]);

  // En mode refs, active la première carte chargée.
  useEffect(() => {
    if (mode === 'refs' && cards && cards.length > 0 && activeCardId == null) {
      setActiveCardId(cards[0].id);
    }
  }, [mode, cards, activeCardId]);

  // `?carnet=` (ou l'ancien `?signets=1`) — ouvre le carnet au montage, sur un onglet ou une étude.
  useEffect(() => {
    if (bookmarksOpenedRef.current || !openCarnetOnMount) return;
    bookmarksOpenedRef.current = true;
    const v = openCarnetOnMount;
    openCarnet(
      v === 'etudes' || v === 'surlignes' || v === 'notes' ? { tab: v } : v === '1' ? { tab: 'etudes' } : { tab: 'etudes', studyId: v },
    );
  }, [openCarnetOnMount, openCarnet]);

  // Reprise Strong : au retour d'une fiche /strong/[code] (bouton retour), restaure la sélection,
  // rouvre le panneau Strong et réactive le token mémorisé avant la navigation. One-shot, consomme
  // le contexte du store (sessionStorage). L'effet de vidage-sélection au changement de passage
  // tourne avant celui-ci (no-op au montage) → la sélection restaurée n'est pas écrasée. Spec 29.
  useEffect(() => {
    if (strongResumeRef.current) return;
    const resume = useStrongResume.getState().consume();
    if (resume?.origin) {
      strongResumeRef.current = true;
      originRestoreRef.current = resume.origin;
      return;
    }
    if (!resume || resume.selectedIds.length === 0) {
      strongResumeRef.current = true;
      return;
    }
    strongResumeRef.current = true;
    selection.set(resume.selectedIds);
    setResumeActiveToken(resume.activeToken);
    setStrongsOpen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Questions en lisant (spec 54) ------------------------------------------ @nolint

  // Questions du chapitre courant (mode read, si l'option est active), avec les noms de la version.
  const quizzes = useMemo(
    () => (mode === 'read' && prefs.quizEnabled ? getQuizzes(bookId, chapter, primaryId) : []),
    [mode, prefs.quizEnabled, bookId, chapter, primaryId],
  );
  // Sur téléphone, la question se cherche dans le texte ; l'ordinateur garde la carte au choix.
  const findQuestion = useFindQuestion(phone && !compare ? quizzes[0] : undefined);
  const hunting = findQuestion?.hunting === true;
  const tryVerse = findQuestion?.tryVerse;

  // --- Personnages et scènes (spec 53) ----------------------------------------- @nolint

  const [infoSheetOpen, setInfoSheetOpen] = useState(false);
  const voices = useChapterVoices(bookId, chapter, phone && mode === 'read' && !compare ? verses : undefined, primaryId);
  const { active: activeVoice, start: startVoice } = voices;
  const voiceOn = activeVoice != null;
  // Écoute : le texte lu se peint au fil de la voix et la page suit (spec 37, phase 2).
  const audioFollow = useAudioFollow({
    audioRef: audio.audioRef,
    verse: audio.currentVerse,
    isPlaying: audio.isPlaying,
    scopeId: mode === 'refs' && activeCardId ? `verse-card-${activeCardId}` : undefined,
    follow: prefs.followAudio && !hunting && !voiceOn,
    reduceMotion: prefs.reduceMotion,
  });
  // À la fermeture, la voix arrêtée reste montée le temps que la lumière revienne ; « réduire les
  // animations » coupe court (aucun état de sortie).
  const voiceExit = prefs.reduceMotion ? null : voices.exit;
  const stopHunt = findQuestion?.stop;
  // Le passage en cours vient au milieu de l'écran.
  useEffect(() => {
    if (!activeVoice) return;
    const id = window.requestAnimationFrame(() => {
      document
        .querySelector('[data-voice="now"]')
        ?.scrollIntoView({ behavior: prefs.reduceMotion ? 'auto' : 'smooth', block: 'center' });
    });
    return () => window.cancelAnimationFrame(id);
  }, [activeVoice, prefs.reduceMotion]);
  const openInfo = useCallback(() => {
    if (!phone) return setInfoOpen((o) => !o);
    stopHunt?.();
    openAfterDock(() => setInfoSheetOpen(true));
  }, [phone, stopHunt]);
  const openFromInfo = useCallback(
    (b: string, c: number, v: number) => {
      setInfoSheetOpen(false);
      router.replace(`/${locale}/read?livre=${b}&chap=${c}&v=${v}`, { scroll: false });
    },
    [router, locale],
  );

  // --- Raccourcis clavier ----------------------------------------------------- @nolint

  // F : l'étude « Favoris », qui reprend les anciens favoris (spec 56).
  const openFavorites = useCallback(() => openCarnet({ tab: 'etudes', studyId: 'favoris' }), [openCarnet]);

  // Clic sur une entrée d'historique : bascule la lecture sur la référence (préserve la sélection
  // `?v=` éventuelle) et referme la feuille — le dock remonte à sa sortie (rituel).
  const goToHistoryEntry = useCallback(
    (id: string) => {
      const entry = history.find((e) => e.id === id);
      if (!entry) return;
      setInfoOpen(false);
      const v = entry.selection ? `&v=${entry.selection}` : '';
      router.replace(`/${locale}/read?livre=${entry.bookId}&chap=${entry.chapter}${v}`, { scroll: false });
      setHistoryPanelOpen(false);
    },
    [history, router, locale],
  );

  useReaderShortcuts({
    mode,
    goPrev,
    goNext,
    cycleLayout,
    biggerText,
    smallerText,
    setColumns: prefs.setColumns,
    toggleFocus: prefs.toggleFocus,
    cycleTheme,
    toggleBookmarkPanel,
    toggleHistoryPanel,
    toggleNotesPanel,
    toggleInfo: openInfo,
    onFavorites: openFavorites,
    onToggleHelp: () => setHelpOpen((o) => !o),
    onEscape: () => setHelpOpen(false),
  });

  // --- Sélection -------------------------------------------------------------- @nolint

  const handleVerseClick = useCallback(
    (id: string) => {
      if (window.getSelection()?.toString()) return;
      // Recherche en cours : toucher un verset répond, sans ouvrir son panneau.
      if (hunting) {
        tryVerse?.(Number(id.split(':').pop()));
        return;
      }
      // Paroles éclairées : le texte se lit, il ne se sélectionne pas.
      if (voiceOn) return;
      const willSelect = !selection.isSelected(id);
      selection.toggle(id);
      // Desktop : démarre le minuteur d'apparition du cluster dès la sélection au clic (sans
      // devoir quitter puis re-survoler le verset) ; à la désélection, on referme.
      if (coarse) return;
      if (willSelect) hover.startHoverCluster(id);
      else hover.endHoverCluster();
    },
    [selection, coarse, hover, hunting, tryVerse, voiceOn],
  );

  // Effacer la sélection (action « ✕ » du cluster). La surbrillance `?v=` (URL) persiste jusqu'à
  // la prochaine navigation — elle ne dérive pas de la sélection.
  const clearSelection = useCallback(() => {
    selection.clear();
  }, [selection]);

  const onSelectChip = useCallback((id: string) => {
    setActiveCardId(id);
    if (typeof document !== 'undefined') {
      document.getElementById(`verse-card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Ouvre le pop des renvois d'un verset (mode read).
  const openRefsForVerse = useCallback(
    (verseNumber: number) => {
      const list = crossRefs.getForVerse(verseNumber);
      if (list.length === 0) return;
      setRefsTarget({ verse: verseNumber, refs: list });
    },
    [crossRefs],
  );

  // Ouvre l'avant/après d'un verset révisé (spec 41).
  const openRevisionForVerse = useCallback(
    (verseNumber: number) => {
      const revisions = chapterRevisions.forVerse(verseNumber);
      if (revisions.length === 0) return;
      openAfterDock(() => setRevisionTarget({ verse: verseNumber, revisions }));
    },
    [chapterRevisions],
  );

  // Clic sur un renvoi : bascule la lecture sur la cible (`?v=` surligne le verset/plage cible).
  const goToCrossRef = useCallback(
    (ref: CrossRef) => {
      const v = ref.verseEnd ? `${ref.verseStart}-${ref.verseEnd}` : String(ref.verseStart);
      setInfoOpen(false);
      router.replace(`/${locale}/read?livre=${ref.bookId}&chap=${ref.chapter}&v=${v}`, { scroll: false });
      // Tactile : on referme le pop pour révéler le verset cible derrière.
      if (coarse) setRefsTarget(null);
    },
    [router, locale, coarse],
  );

  // Clic sur une occurrence Strong : bascule la lecture sur ce verset (`?v=`).
  const goToOccurrence = useCallback(
    (occ: StrongOccurrence) => {
      setInfoOpen(false);
      router.replace(`/${locale}/read?livre=${occ.bookId}&chap=${occ.chapter}&v=${occ.verse}`, {
        scroll: false,
      });
      if (coarse) closeConcordance();
    },
    [router, locale, coarse, closeConcordance],
  );

  // Navigue vers la fiche détail d'un code Strong (depuis une référence d'`origine` dans le panneau
  // Strong). `push` (pas `replace`) pour que le bouton retour revienne au lecteur. Avant de quitter,
  // mémorise la sélection + le token actif + le passage courant dans le store de reprise (consommé
  // au remontage). Spec 29 ; étendu par la spec 31 (bookId/chapter pour le bouton retour).
  const navigateStrong = useCallback(
    (code: string, source?: { verseId: string; strongCode?: string }) => {
      useStrongResume.getState().setResume({
        selectedIds: [...selection.selectedIds],
        activeToken: source?.strongCode ? { verseId: source.verseId, strongCode: source.strongCode } : null,
        bookId,
        chapter,
      });
      router.push(`/${locale}/strong/${code}`);
    },
    [router, locale, selection.selectedIds, bookId, chapter],
  );

  // --- Quiz (Phase 6) --------------------------------------------------------- @nolint


  // « Voir le verset » d'une question : bascule la lecture sur le verset cible (`?v=`).
  const onNavigateQuiz = useCallback(
    (b: string, c: number, v: string) => {
      setInfoOpen(false);
      router.replace(`/${locale}/read?livre=${b}&chap=${c}&v=${v}`, { scroll: false });
    },
    [router, locale],
  );

  // --- Signets & notes (Phase 5) ---------------------------------------------- @nolint

  // Carnet : ouvrir un passage (le carnet se ferme, la lecture va au verset, signalé par `?v=`).
  const openPassageFromCarnet = useCallback(
    (b: string, c: number, v?: number) => {
      setCarnet(null);
      setInfoOpen(false);
      router.replace(`/${locale}/read?livre=${b}&chap=${c}${v ? `&v=${v}` : ''}`, { scroll: false });
    },
    [router, locale],
  );
  // Carnet : modifier une note, puis revenir à la liste des notes.
  const editNoteFromCarnet = useCallback(
    (id: string, returnTo: NotebookTarget) => {
      const n = annotations.getNote(id);
      if (!n || !n.verses[0]) return;
      noteFromCarnetRef.current = returnTo;
      setCarnet(null);
      setNoteEditor({ anchorVerse: n.verses[0], initialVerses: n.verses, initialNoteId: n.id });
    },
    [annotations],
  );

  // Nouvelle note sur un verset d'une étude (spec 49).
  const addNoteFromCarnet = useCallback((v: StudyVerse, returnTo: NotebookTarget) => {
    if (!v.bookId || v.chapter == null || v.verse == null) return;
    const ref: VerseRef = { verseId: v.id, bookId: v.bookId, chapter: v.chapter, verse: v.verse, reference: v.reference, text: v.text };
    noteFromCarnetRef.current = returnTo;
    setCarnet(null);
    setNoteEditor({ anchorVerse: ref, initialVerses: [ref], initialNoteId: null });
  }, []);

  // Construit un VerseRef depuis un id de sélection (via selectionData).
  const verseRefFromSelId = useCallback(
    (selId: string): VerseRef | null => {
      const d = selectionData.get(selId);
      if (!d || !d.bookId || d.chapter == null || d.verse == null) return null;
      return {
        verseId: bmIdFor(d.bookId, d.chapter, d.verse),
        bookId: d.bookId,
        chapter: d.chapter,
        verse: d.verse,
        reference: d.reference,
        text: d.text,
      };
    },
    [selectionData, bmIdFor],
  );

  /** Les ids bmIdFor de la sélection courante — pilules vives du carnet (spec 60). */
  const carnetSelectionIds = useMemo(() => {
    const ids: string[] = [];
    for (const id of selection.selectedIds) {
      const d = selectionData.get(id);
      if (!d || !d.bookId || d.chapter == null || d.verse == null) continue;
      ids.push(bmIdFor(d.bookId, d.chapter, d.verse));
    }
    return ids;
  }, [selection.selectedIds, selectionData, bmIdFor]);

  // Ouvre le lecteur de note (index) sur la sélection (action « Note » du cluster, spec 34).
  // On affiche d'abord les notes déjà liées à la sélection (intersection) avant écriture ;
  // la création se fait depuis le viewer via `createNoteFromSelection`.
  const openNoteForSelection = useCallback(() => {
    const nt = verseActions.noteTarget;
    if (!nt) return;
    const anchorVerse: VerseRef = {
      verseId: nt.id,
      bookId: nt.bookId,
      chapter: nt.chapter,
      verse: nt.verse,
      reference: nt.reference,
      text: nt.text,
    };
    const selected = selection.selectedIds
      .map(verseRefFromSelId)
      .filter((v): v is VerseRef => v !== null);
    const verses = selected.length > 0 ? selected : [anchorVerse];
    const notes = annotations.notesForVerses(verses.map((v) => v.verseId));
    // Aucune note encore : on écrit tout de suite, sans écran intermédiaire.
    if (notes.length === 0) {
      setNoteEditor({ anchorVerse, initialVerses: verses, initialNoteId: null });
      return;
    }
    setNoteViewer({
      anchorVerse,
      notes,
      activeNoteId: null,
      selectionVerses: verses,
    });
  }, [verseActions.noteTarget, selection.selectedIds, verseRefFromSelId, annotations]);

  // Ouvre le lecteur de note (lecture seule) depuis l'indicateur en marge d'un verset.
  const openNoteForVerse = useCallback(
    (verseNumber: number) => {
      const v = (verses ?? []).find((x) => x.number === verseNumber);
      const verseId = bmIdFor(bookId, chapter, verseNumber);
      const anchorVerse: VerseRef = {
        verseId,
        bookId,
        chapter,
        verse: verseNumber,
        reference: `${book?.name ?? bookId} ${chapter}:${verseNumber}`,
        text: v?.text ?? '',
      };
      const notes = annotations.notesForVerse(verseId);
      if (notes.length === 0) return;
      setNoteViewer({
        anchorVerse,
        notes,
        activeNoteId: notes.length === 1 ? notes[0].id : null,
      });
    },
    [verses, bmIdFor, bookId, chapter, book, annotations],
  );

  // Bascule du viewer vers l'éditeur : ouvre l'éditeur pré-rempli avec la note active.
  const editNoteFromViewer = useCallback(
    (noteId: string) => {
      const note = annotations.getNote(noteId);
      if (!note) return;
      const anchor = noteViewer?.anchorVerse ?? note.verses[0];
      setNoteViewer(null);
      setNoteEditor({
        anchorVerse: anchor,
        initialVerses: note.verses,
        initialNoteId: note.id,
      });
    },
    [annotations, noteViewer],
  );

  // Création depuis le viewer de sélection (bouton « Créer… », spec 34) : ferme le viewer
  // et ouvre l'éditeur vierge pré-rempli avec les versets sélectionnés.
  const createNoteFromSelection = useCallback(() => {
    if (!noteViewer) return;
    const verses =
      noteViewer.selectionVerses && noteViewer.selectionVerses.length > 0
        ? noteViewer.selectionVerses
        : [noteViewer.anchorVerse];
    setNoteViewer(null);
    setNoteEditor({
      anchorVerse: noteViewer.anchorVerse,
      initialVerses: verses,
      initialNoteId: null,
    });
  }, [noteViewer]);

  // Clic sur une note (panneau) : bascule la lecture sur le verset ancre et ouvre le viewer.
  const goToNote = useCallback(
    (id: string) => {
      const n = annotations.getNote(id);
      if (!n) return;
      const anchor = n.verses[0];
      if (!anchor) return;
      setActiveNoteId(id);
      setInfoOpen(false);
      router.replace(`/${locale}/read?livre=${anchor.bookId}&chap=${anchor.chapter}&v=${anchor.verse}`, {
        scroll: false,
      });
      // Ouvre le viewer pour cette note (et les autres notes du même verset).
      const allNotes = annotations.notesForVerse(anchor.verseId);
      setNoteViewer({
        anchorVerse: anchor,
        notes: allNotes.length > 0 ? allNotes : [n],
        activeNoteId: n.id,
      });
    },
    [annotations, router, locale, coarse],
  );

  // --- Faisceau de props du cluster d'actions --------------------------------- @nolint

  const strongsAvailable = primary.hasStrongs !== false;

  const testamentLang: 'Grec' | 'Hébreu' = book?.section === 'messie' ? 'Grec' : 'Hébreu';
  const firstSelected = verseActions.selectionStudyItems[0];
  function firstSelectedVerse(): number | null {
    return mode === 'read' && firstSelected?.verse != null ? firstSelected.verse : null;
  }

  // --- Mots d'origine sous le texte, au téléphone (spec 55) ------------------- @nolint

  const originAvailable = mode === 'read' && !compare && strongsAvailable;
  const verseNumbers = useMemo(() => (verses ?? []).map((v) => v.number), [verses]);
  const origin = useOriginDisplay({ version: primaryId, bookId, chapter, verseNumbers, available: originAvailable });
  const { restore: restoreOrigin, closeWord: closeOriginWord, word: originWord } = origin;
  useEffect(() => {
    const r = originRestoreRef.current;
    if (!r || !origin.enabled) return;
    originRestoreRef.current = null;
    restoreOrigin(r);
  }, [origin.enabled, restoreOrigin]);
  // Sélectionner un verset ferme la fiche : le panneau du verset reprend la place du dock.
  useEffect(() => {
    if (selection.count > 0 && originWord) closeOriginWord();
  }, [selection.count, originWord, closeOriginWord]);
  // Dernier mot ouvert, gardé pendant que la fiche glisse vers le bas.
  const lastOriginWord = useRef(originWord);
  if (originWord) lastOriginWord.current = originWord;
  const sheetWord = originWord ?? lastOriginWord.current;
  const navigateStrongFromOrigin = useCallback(
    (code: string) => {
      if (originWord) {
        useStrongResume.getState().setResume({
          selectedIds: [],
          activeToken: null,
          bookId,
          chapter,
          origin: { verse: originWord.verse, index: origin.wordIndex, single: origin.single != null && !origin.globalOn },
        });
      }
      router.push(`/${locale}/strong/${code}`);
    },
    [originWord, origin.wordIndex, origin.single, origin.globalOn, bookId, chapter, router, locale],
  );
  const originLabel = [
    origin.layers.word && testamentLang,
    origin.layers.pron && 'prononciation',
    origin.layers.num && 'numéro',
  ]
    .filter(Boolean)
    .join(', ');
  // « α Grec » du panneau du verset : au téléphone, annote ce verset et ouvre la fiche du premier mot.
  const openOriginForSelection =
    origin.enabled && firstSelectedVerse() != null
      ? () => {
          const n = firstSelectedVerse()!;
          clearSelection();
          origin.startSingle(n);
        }
      : null;
  const selectionRefs =
    mode === 'read' && verseActions.selectionStudyItems.length === 1 && firstSelected?.verse != null
      ? crossRefs.getForVerse(firstSelected.verse)
      : [];

  // « Écouter » de la sélection (spec 59) : les versets choisis qui ont de l'audio, lus seuls.
  const selectedAudioVerses =
    mode === 'read'
      ? verseActions.selectionStudyItems
          .map((item) => item.verse)
          .filter((n): n is number => n != null && (verses ?? []).some((v) => v.number === n && v.audio))
      : [];
  const listeningSelection = audio.isActive && audio.limited;

  const verseActionsBundle: VerseActionsBundle = {
    count: selection.count,
    reference: verseActions.selectionReference,
    onCopy: verseActions.copyPassage,
    onListen:
      selectedAudioVerses.length > 0
        ? () => (listeningSelection ? audio.stop() : audio.playVerses(selectedAudioVerses))
        : undefined,
    listening: listeningSelection,
    onClear: clearSelection,
    // Comprendre
    originalLanguage: testamentLang,
    onStrongs: strongsAvailable ? (openOriginForSelection ?? toggleStrongs) : undefined,
    strongsOpen: strongsOpen || originWord != null,
    onCompare:
      verseActions.selectionStudyItems.length > 0 ? () => openAfterDock(() => setCompareOpen(true)) : undefined,
    onCrossRefs:
      selectionRefs.length > 0 && firstSelected?.verse != null
        ? () => openAfterDock(() => openRefsForVerse(firstSelected.verse!))
        : undefined,
    // Surligner : la couleur choisie surligne puis ferme le panneau (la surbrillance de la
    // sélection masquerait le feutre) ; la couleur déjà active retire le surlignage.
    onHighlight: (color) => {
      verseActions.highlightSelected(color);
      clearSelection();
    },
    highlightColor: verseActions.selectionHighlightColor,
    // Garder
    onNote: verseActions.selectionContiguous ? openNoteForSelection : undefined,
    hasNote: verseActions.selectionHasNote,
    onStudy:
      verseActions.selectionStudyItems.length > 0 ? () => openAfterDock(() => setStudyPickerOpen(true)) : undefined,
    studyCount: verseActions.selectionStudyCount,
  };


  // --- Mise en page ----------------------------------------------------------- @nolint

  const focusActive = prefs.focusMode && selection.count > 0;
  const dimmed = useCallback(
    (isSel: boolean, isHl: boolean) => focusActive && !isSel && !isHl,
    [focusActive],
  );

  // Balayage horizontal sur le texte → chapitre voisin (spec 45). Tactile, lecture continue seule,
  // jamais pendant une sélection ni en vue parallèle (les panneaux sont hors de <main>).
  useChapterSwipe(mainRef, {
    enabled: coarse && mode === 'read' && !compare && selection.count === 0 && !strongsOpen && originWord == null && !hunting && !voiceOn,
    onNext: goNext,
    onPrev: goPrev,
  });

  const wrapCls = COLUMN_WRAP[prefs.columns];
  const maxWCls = contentMaxClass(prefs.columns, prefs.measure);
  const textSizeStyle = {
    fontSize: `${prefs.fontSize}px`,
    lineHeight: lineHeightValue(prefs.lineHeight),
  } as React.CSSProperties;

  return (
    <>
      <ReaderTopbar
        mode={mode}
        cards={cards ?? []}
        activeId={activeCardId}
        onSelectChip={onSelectChip}
        bookId={bookId}
        chapter={chapter}
        canPrev={canPrev}
        canNext={canNext}
        goPrev={goPrev}
        goNext={goNext}
        navigate={navigate}
        focusMode={prefs.focusMode}
        coarse={coarse}
        logoStyle={prefs.logoStyle}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <main ref={mainRef} className="reader-scroll min-h-screen bg-background">
        {error ? (
          <div className="mx-auto mt-32 max-w-md px-4 text-center text-sm text-muted-foreground">
            Impossible de charger ce passage. Vérifiez votre connexion puis réessayez.
          </div>
        ) : loading ? (
          <OBibleReaderSkeleton
            columns={prefs.columns}
            measure={prefs.measure}
            fontSize={prefs.fontSize}
            lineHeight={prefs.lineHeight}
            layout={prefs.layout}
          />
        ) : mode === 'read' ? (
          compare ? (
            <OParallelReader
              bookId={bookId}
              chapter={chapter}
              title={bookName}
              primary={primary}
              secondary={compare}
              primaryVerses={verses ?? []}
              fontSize={prefs.fontSize}
              lineHeight={lineHeightValue(prefs.lineHeight)}
            />
          ) : verses && verses.length > 0 ? (
            <ReaderContent
              verses={verses}
              layout={prefs.layout}
              maxWCls={maxWCls}
              wrapCls={wrapCls}
              textSizeStyle={textSizeStyle}
              bookId={bookId}
              chapter={chapter}
              bookName={bookName}
              bookInfo={bookInfo ?? null}
              infoOpen={infoOpen}
              onToggleInfo={openInfo}
              quizzes={quizzes}
              onNavigateQuiz={onNavigateQuiz}
              onQuizSeen={(id) => useQuizSeen.getState().markSeen(id)}
              phone={phone}
              findQuestion={findQuestion}
              activeVoice={activeVoice}
              voiceExit={voiceExit}
              onKeepVerse={(n) => selection.set([`${bookId}:${chapter}:${n}`])}
              reduceMotion={prefs.reduceMotion}
              primary={primary}
              highlightSet={highlightSet}
              highlightFirst={highlightFirst}
              highlightRef={highlightRef}
              selection={selection}
              coarse={coarse}
              focusMode={prefs.focusMode}
              focusActive={focusActive}
              dimmed={dimmed}
              handleVerseClick={handleVerseClick}
              bmIdFor={bmIdFor}
              studyColorOf={studyColorOf}
              highlightOf={annotations.highlightOf}
              hasNote={(id) => annotations.hasNote(id)}
              onOpenNote={openNoteForVerse}
              refsCountFor={(n) => crossRefs.countForVerse(n)}
              crossRefsMode={prefs.crossRefsMode}
              onOpenRefs={openRefsForVerse}
              isRevised={(n) => chapterRevisions.byVerse.has(n)}
              revisionMarksMode={prefs.revisionMarks}
              onOpenRevision={openRevisionForVerse}
              hover={hover}
              verseActions={verseActionsBundle}
              currentAudioVerse={audio.currentVerse}
              isAudioPlaying={audio.isPlaying}
              onPlayAudioVerse={audio.playVerse}
              onToggleListen={audio.toggle}
              audioVerseMode={prefs.audioVerseButton}
              nextChapter={nextChapter}
              prevChapter={prevChapter}
              onGoChapter={goChapter}
              origin={
                origin.enabled
                  ? {
                      layersFor: origin.layersFor,
                      byVerse: origin.byVerse,
                      activeWord: originWord ? { verse: originWord.verse, index: origin.wordIndex } : null,
                      onWord: origin.openWord,
                      reminder: origin.globalOn
                        ? {
                            label: originLabel.charAt(0).toUpperCase() + originLabel.slice(1),
                            glyph: testamentLang === 'Grec' ? 'α' : 'א',
                            onChoose: () => openAfterDock(() => setTextSettingsOpen(true)),
                            onHide: origin.hideAll,
                          }
                        : null,
                    }
                  : undefined
              }
            />
          ) : (
            <div className="mx-auto mt-32 max-w-md px-4 text-center text-sm text-muted-foreground">
              Aucun verset trouvé pour ce passage.
            </div>
          )
        ) : (
          <div className="mt-24 px-4 pb-28 pt-6">
            <div className="mx-auto max-w-[60ch]">
              {cards && cards.length > 0 ? (
                cards.map((verse, i) => (
                  <VerseCard
                    key={verse.id}
                    verse={verse}
                    index={i}
                    isActive={activeCardId === verse.id}
                    selectable
                    isSelected={selection.isSelected(verse.id)}
                    onToggleSelect={() => selection.toggle(verse.id)}
                    fontSize={prefs.fontSize}
                    currentAudioVerse={audio.currentVerse}
                    onPlayAudioVerse={audio.playVerse}
                    audioVerseMode={prefs.audioVerseButton}
                  />
                ))
              ) : (
                <p className="py-20 text-center text-sm text-muted-foreground">Aucune référence à afficher.</p>
              )}
            </div>
          </div>
        )}
      </main>

      {hunting && findQuestion && <FindQuestionBar question={findQuestion} />}
      {activeVoice && (
        <VoiceBar
          active={activeVoice}
          versionId={primaryId}
          reduceMotion={prefs.reduceMotion}
          onMove={voices.move}
          onStop={voices.stop}
        />
      )}
      <ChapterInfoSheet
        open={infoSheetOpen}
        onClose={() => setInfoSheetOpen(false)}
        onExited={() => dockAway(false)}
        bookName={bookName}
        chapter={chapter}
        versionId={primaryId}
        bookInfo={bookInfo ?? null}
        verses={verses ?? []}
        content={voices}
        onGoToVerse={(v) => openFromInfo(bookId, chapter, v)}
        onOpenPassage={openFromInfo}
        onVoice={(id) => {
          setInfoSheetOpen(false);
          selection.clear();
          startVoice(id);
        }}
      />

      <ReaderDock
        away={hunting || voiceOn || voiceExit != null}
        mode={mode}
        coarse={coarse}
        selectionCount={selection.count}
        strongsOpen={strongsOpen}
        verseActions={verseActionsBundle}
        historyPanelOpen={historyPanelOpen}
        toggleHistoryPanel={toggleHistoryPanel}
        carnetOpen={carnet != null}
        onOpenCarnet={toggleBookmarkPanel}
        onOpenTextSettings={() => openAfterDock(() => setTextSettingsOpen(true))}
        canPrev={canPrev}
        canNext={canNext}
        goPrev={goPrev}
        goNext={goNext}
        player={dockPlayer && { ...dockPlayer, away: audioFollow.away, onResume: audioFollow.resume }}
      />

      <ListenSheet
        open={listenOpen}
        onClose={() => setListenOpen(false)}
        player={dockPlayer && { ...dockPlayer, stopping }}
        onPrev={audio.prev}
        onNext={audio.next}
        onStop={stopListening}
        nextLabel={nextAudioLabel}
      />

      {/* Fiche d'un mot d'origine (spec 55), à la place du dock. */}
      <OriginWordSheet
        open={originWord != null}
        reference={sheetWord ? `${bookName ?? bookId} ${chapter}:${sheetWord.verse}` : ''}
        verseId={sheetWord ? `${bookId}:${chapter}:${sheetWord.verse}` : ''}
        bookId={bookId}
        verse={origin.verseData}
        wordIndex={origin.wordIndex}
        onSelectWord={(i) => originWord && origin.openWord(originWord.verse, i)}
        onClose={closeOriginWord}
        onExited={() => dockAway(false)}
        onShowEverywhere={origin.single != null && !origin.globalOn ? origin.showEverywhere : undefined}
        experimental={primary.strongsExperimental === true}
        onSeeOccurrences={openConcordance}
        onNavigateStrong={navigateStrongFromOrigin}
        onGoOccurrence={(occ) => {
          closeOriginWord();
          goToOccurrence(occ);
        }}
      />

      <TextSettingsSheet
        open={textSettingsOpen}
        onClose={() => setTextSettingsOpen(false)}
        originLanguage={testamentLang}
        originAvailable={originAvailable}
        showLayout={mode === 'read'}
        livePreview
      />

      <FocusControl
        open={prefs.focusMode}
        coarse={coarse}
        selectionCount={selection.count}
        strongsAvailable={strongsAvailable}
        strongsOpen={strongsOpen}
        onToggleFocus={prefs.toggleFocus}
        onToggleStrongs={toggleStrongs}
      />

      <ShortcutsHelp open={helpOpen} onClose={() => setHelpOpen(false)} />

      {/* Panneau Strong des versets sélectionnés (Phase 4). */}
      <StrongPanel
        open={strongsOpen && strongsAvailable}
        loading={strongsLoading}
        verses={strongsView}
        skeletonRows={strongsCount}
        experimental={primary.strongsExperimental === true}
        version={primary}
        onVersion={(id) => setPrimary(id)}
        onSeeOccurrences={openConcordance}
        onNavigateStrong={navigateStrong}
        initialActiveStrong={resumeActiveToken ?? undefined}
        covered={concordance != null}
        onClose={() => setStrongsOpen(false)}
      />

      {/* Concordance d'un numéro Strong (par-dessus le panneau Strong). */}
      {concordance && (
        <StrongConcordance
          open
          version={primaryId}
          code={concordance.code}
          title={concordance.title}
          lang={concordance.lang}
          onNavigate={goToOccurrence}
          onBack={closeConcordance}
          onClose={closeConcordance}
        />
      )}

      {/* Carnet (spec 48). */}
      <NotebookSheet
        target={carnet}
        onClose={() => setCarnet(null)}
        onExited={() => {
          if (historyFromCarnetRef.current) {
            historyFromCarnetRef.current = false;
            setHistoryPanelOpen(true);
            return;
          }
          if (sheetHandoffRef.current) {
            sheetHandoffRef.current = false;
            return;
          }
          dockAway(false);
        }}
        version={primaryId}
        currentVerseIds={carnetSelectionIds}
        onOpenPassage={openPassageFromCarnet}
        onEditNote={editNoteFromCarnet}
        onAddNote={addNoteFromCarnet}
        onPresent={(id) => {
          setCarnet(null);
          setPresenting(id);
        }}
        onOpenHistory={() => {
          historyFromCarnetRef.current = true;
          setCarnet(null);
        }}
      />

      <StudyPresenter
        studyId={presenting}
        onClose={() => {
          const id = presenting;
          setPresenting(null);
          if (id) setCarnet({ tab: 'etudes', studyId: id });
        }}
      />

      {/* Historique : la feuille au style du dock (spec 64). */}
      <HistoryPanel
        open={historyPanelOpen}
        history={history}
        currentKey={`${bookId}:${chapter}`}
        onSelect={goToHistoryEntry}
        onRemove={removeHistoryEntry}
        onClear={clearHistory}
        onClose={() => setHistoryPanelOpen(false)}
        onExited={() => {
          if (sheetHandoffRef.current) {
            sheetHandoffRef.current = false;
            return;
          }
          dockAway(false);
        }}
      />

      {/* Lecteur de note (lecture seule). */}
      <NoteViewer
        key={noteViewer ? 'nv-open' : 'nv-closed'}
        open={noteViewer != null}
        anchorVerse={noteViewer?.anchorVerse ?? null}
        notes={noteViewer?.notes ?? []}
        activeNoteId={noteViewer?.activeNoteId ?? null}
        onEdit={editNoteFromViewer}
        onClose={() => setNoteViewer(null)}
        onCreate={
          noteViewer?.selectionVerses != null ? createNoteFromSelection : undefined
        }
        selectionCount={noteViewer?.selectionVerses?.length ?? 1}
        forceIndex={noteViewer?.selectionVerses != null}
        selectionVerses={noteViewer?.selectionVerses}
      />

      {/* Éditeur de note plein écran (multi-versets). */}
      <NoteEditor
        open={noteEditor != null}
        anchorVerse={noteEditor?.anchorVerse ?? null}
        initialVerses={noteEditor?.initialVerses ?? []}
        initialText={noteEditor ? annotations.getNote(noteEditor.initialNoteId ?? '')?.text ?? '' : ''}
        initialNoteId={noteEditor?.initialNoteId ?? null}
        otherNotes={
          noteEditor
            ? annotations
                .notesForVerse(noteEditor.anchorVerse.verseId)
                .filter((n) => n.id !== noteEditor.initialNoteId)
            : []
        }
        version={primaryId}
        onSave={(noteId, vrs, text) => {
          const saved = annotations.saveNote(noteId, vrs, text);
          if (saved) showToast(noteId ? 'Note enregistrée' : 'Note ajoutée', 'hugeicons:notebook-pen');
          else if (noteId) showToast('Note supprimée', 'hugeicons:delete-02');
        }}
        onDelete={(noteId) => {
          annotations.removeNote(noteId);
          showToast('Note supprimée', 'hugeicons:delete-02');
          if (activeNoteId === noteId) setActiveNoteId(null);
        }}
        onClose={() => {
          setNoteEditor(null);
          if (noteFromCarnetRef.current) {
            const back = noteFromCarnetRef.current;
            noteFromCarnetRef.current = null;
            setCarnet(back);
          }
        }}
      />

      {/* Renvois d'un verset (cross-references). */}
      <CrossRefs
        open={refsTarget != null}
        reference={`${book?.name ?? bookId} ${chapter}:${refsTarget?.verse ?? ''}`}
        refs={refsTarget?.refs ?? []}
        version={primaryId}
        onNavigate={goToCrossRef}
        onClose={() => setRefsTarget(null)}
        onExited={() => dockAway(false)}
      />

      {/* Panneau du verset (spec 47) : Comparer et Étude. */}
      <VerseCompare
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onExited={() => dockAway(false)}
        reference={verseActions.selectionReference}
        items={verseActions.selectionStudyItems.map((v) => ({
          id: `${v.bookId}:${v.chapter}:${v.verse}`,
          bookId: v.bookId!,
          chapter: v.chapter!,
          verse: v.verse!,
        }))}
        primaryId={primaryId}
      />
      <StudyPicker
        open={studyPickerOpen}
        onClose={() => setStudyPickerOpen(false)}
        onExited={() => dockAway(false)}
        reference={verseActions.selectionReference}
        studies={studies.studies}
        verseIds={verseActions.selectedBookmarkIds}
        onToggle={verseActions.toggleStudyForSelection}
        onCreate={verseActions.createStudyForSelection}
      />

      {/* Avant/après d'un verset révisé récemment (spec 41). */}
      <VerseRevision
        open={revisionTarget != null}
        reference={`${book?.name ?? bookId} ${chapter}:${revisionTarget?.verse ?? ''}`}
        revisions={revisionTarget?.revisions ?? []}
        onClose={() => setRevisionTarget(null)}
        onExited={() => dockAway(false)}
      />

      <AudioPlayer
        open={audio.isActive}
        isPlaying={audio.isPlaying}
        title={audioTitle}
        currentVerse={audio.currentVerse}
        onToggle={audio.toggle}
        onStop={stopListening}
        stopping={stopping}
        nextLabel={nextAudioLabel}
        continueNext={continueNext}
        onToggleContinue={toggleContinue}
        inDock={!hunting && !voiceOn}
        away={audioFollow.away}
        onResume={audioFollow.resume}
      />

      {/* Lecteur audio unique (spec 37) — piloté par useAudioReader via ref. */}
      <audio ref={audio.audioRef} preload="metadata" className="hidden" />
      {/* Annonce lecteur d'écran : verset en cours de lecture. */}
      <span aria-live="polite" className="sr-only">
        {audio.currentVerse != null && audio.isPlaying ? `Verset ${audio.currentVerse} en lecture` : ''}
      </span>
    </>
  );
}

export default TReader;