'use client';

import { Fragment, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject, useMemo } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { ChapterVerse, BookInfo } from '@/src/domain/entities';
import type { BibleVersion } from '@/src/shared/constants/bible-versions';
import type {
  ReadingLayout,
  CrossRefsMode,
  AudioVerseButtonMode,
  RevisionMarksMode,
  VoiceEraseMode,
} from '@/src/shared/constants/reader-preferences';
import type { VerseSelection } from '@/src/presentation/hooks/use-verse-selection';
import type { HoverCluster } from '@/src/presentation/hooks/use-hover-cluster';
import { VerseNumber } from '@/src/presentation/components/atoms/a-verse-number';
import { AAudioVerseButton } from '@/src/presentation/components/atoms/a-audio-verse-button';
import { BookInfoPanel } from '@/src/presentation/components/molecules/m-book-info-panel';
import { VersionCredits } from '@/src/presentation/components/molecules/m-version-credits';
import { FindAnswer, FindPeek, goToFindAnswer } from '@/src/presentation/components/molecules/m-find-answer';
import { FindQuestionCard } from '@/src/presentation/components/molecules/m-find-question';
import { QuizCard } from '@/src/presentation/components/molecules/m-quiz-card';
import type { ActiveVoice } from '@/src/presentation/hooks/use-chapter-voices';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';
import { NextChapterCard } from '@/src/presentation/components/molecules/m-next-chapter-card';
import { getFindData } from '@/src/shared/constants/quiz';
import type { ChapterRef } from '@/src/presentation/lib/reader-helpers';
import { VerseActions, type VerseActionsBundle } from '@/src/presentation/components/molecules/m-verse-actions';
import { HoverCluster as HoverClusterView } from '@/src/presentation/components/molecules/m-hover-cluster';
import { OriginVerseText } from '@/src/presentation/components/molecules/m-origin-verse-text';
import type { OriginLayers } from '@/src/shared/constants/reader-preferences';
import type { OriginVerse } from '@/src/presentation/hooks/use-origin-words';

/** Mots d'origine sous le texte, au téléphone (spec 55). */
export interface ReaderOriginProps {
  /** Lignes à afficher sous un verset, ou null pour le texte simple. */
  layersFor: (verseNumber: number) => OriginLayers | null;
  byVerse: Record<number, OriginVerse>;
  /** Mot dont la fiche est ouverte : verset et rang dans `words`. */
  activeWord: { verse: number; index: number } | null;
  onWord: (verseNumber: number, wordIndex: number) => void;
  /** Ligne de rappel en haut du chapitre, quand des lignes sont choisies pour tout le texte. */
  reminder: { label: string; glyph: string; onChoose: () => void; onHide: () => void } | null;
}

/** Id stable d'un verset en lecture continue. */
export const verseId = (bookId: string, chapter: number, n: number) => `${bookId}:${chapter}:${n}`;

/** Bloc de rendu pour la lecture continue : titre de section ou paragraphe de versets. */
type ReadBlock =
  | { kind: 'title'; key: string; text: string }
  | { kind: 'paragraph'; key: string; verses: ChapterVerse[] };

/** `splitAfter` : le bloc s'arrête après ce verset, pour glisser une explication dessous (spec 54). */
function buildBlocks(verses: ChapterVerse[], splitAfter?: number): ReadBlock[] {
  const blocks: ReadBlock[] = [];
  let current: ChapterVerse[] = [];

  const flush = () => {
    if (current.length > 0) {
      blocks.push({ kind: 'paragraph', key: `p-${current[0].number}`, verses: current });
      current = [];
    }
  };

  for (const v of verses) {
    if (v.titre) {
      flush();
      blocks.push({ kind: 'title', key: `t-${v.number}`, text: v.titre });
    } else if (v.paragraphe === 'start') {
      flush();
    }
    current.push(v);
    if (v.paragraphe === 'end' || v.number === splitAfter) flush();
  }
  flush();
  return blocks;
}

interface ReaderContentProps {
  verses: ChapterVerse[];
  layout: ReadingLayout;
  /** Classes de largeur max + wrap colonnes calculées par le parent. */
  maxWCls: string;
  wrapCls: string;
  /** Taille + interligne en style inline. */
  textSizeStyle: CSSProperties;
  bookId: string;
  chapter: number;
  /** En-tête (infos du livre). */
  bookName?: string;
  bookInfo: BookInfo | null;
  infoOpen: boolean;
  onToggleInfo: () => void;
  /** Quiz du chapitre (affichés dans l'en-tête, Phase 6). */
  quizzes?: import('@/src/shared/constants/quiz').Quiz[];
  /** Navigue vers le verset d'une question quiz. */
  onNavigateQuiz?: (bookId: string, chapter: number, verse: string) => void;
  /** Marque une question quiz comme répondue (persistance). */
  onQuizSeen?: (quizId: string) => void;
  /** Téléphone : question à repérer dans le texte (spec 54), sinon la carte au choix suit le texte. */
  findQuestion?: FindQuestion | null;
  /** Personnage dont les paroles sont colorées (spec 53) ; le reste du texte s'efface. */
  activeVoice?: ActiveVoice | null;
  /** Photo de la voix arrêtée pendant que son trait s'efface (démontage différé, hook). */
  voiceExit?: ActiveVoice | null;
  /** Le trait des paroles s'efface des deux côtés ou depuis la gauche, à la fermeture. */
  voiceErase?: VoiceEraseMode;
  /** Ouvre le panneau du verset depuis l'explication. */
  onKeepVerse?: (verse: number) => void;
  /** Présentation de téléphone (écran tactile ou fenêtre étroite). */
  phone?: boolean;
  reduceMotion?: boolean;
  /** Crédits de version (pied du chapitre). */
  primary: BibleVersion;
  /** Versets surlignés (depuis l'URL `?v=`) + cible de l'auto-scroll. */
  highlightSet: Set<number>;
  highlightFirst: number | null;
  highlightRef: RefObject<HTMLElement | null>;
  selection: VerseSelection;
  coarse: boolean;
  focusMode: boolean;
  focusActive: boolean;
  dimmed: (isSel: boolean, isHl: boolean) => boolean;
  handleVerseClick: (id: string) => void;
  /** Construit l'id stable d'un signet/annotation pour un verset du chapitre courant. */
  bmIdFor: (b: string, c: number, n: number) => string;
  /** Couleur de la première étude qui contient ce verset (soulignement ondulé), sinon rien. */
  studyColorOf: (id: string) => string | undefined;
  /** Couleur de feutre d'un verset (annotation), sinon undefined. */
  highlightOf: (id: string) => string | undefined;
  /** Vrai si le verset porte une note. */
  hasNote: (id: string) => boolean;
  /** Ouvre le lecteur de note du verset (numéro dans le chapitre courant). */
  onOpenNote: (verseNumber: number) => void;
  /** Nombre de renvois (cross-references) d'un verset (0 = pas d'indicateur). */
  refsCountFor: (verseNumber: number) => number;
  /** Quand afficher l'indicateur de renvois : toujours, sélection seule, ou jamais. */
  crossRefsMode: CrossRefsMode;
  /** Ouvre le pop des renvois du verset. */
  onOpenRefs: (verseNumber: number) => void;
  /** Vrai si le verset a été révisé récemment (spec 41). */
  isRevised?: (verseNumber: number) => boolean;
  /** Quand afficher le repère « verset révisé » : toujours, sélection seule, ou jamais. */
  revisionMarksMode?: RevisionMarksMode;
  /** Ouvre l'avant/après du verset révisé. */
  onOpenRevision?: (verseNumber: number) => void;
  /** État du cluster d'actions au survol (vue paragraphe / desktop). */
  hover: HoverCluster;
  /** Faisceau de props du cluster d'actions (desktop hover + tactile dock). */
  verseActions: VerseActionsBundle;
  /** Numéro du verset audio en cours de lecture (null si idle) — spec 37. */
  currentAudioVerse?: number | null;
  /** Vrai si la lecture audio est active (anime l'égaliseur du verset courant). */
  isAudioPlaying?: boolean;
  /** Lit un verset audio précis (interrompt la lecture continue en cours). */
  onPlayAudioVerse?: (n: number) => void;
  /** Play/pause de la piste audio courante. */
  onToggleAudio?: () => void;
  /** Bascule la lecture audio du chapitre depuis l'en-tête. */
  onToggleListen?: () => void;
  /** Affichage du bouton audio par verset : toujours / au survol / jamais (spec 37). */
  audioVerseMode?: AudioVerseButtonMode;
  /** Fin de chapitre sur téléphone (spec 45) : chapitres voisins et navigation. */
  nextChapter?: ChapterRef | null;
  prevChapter?: ChapterRef | null;
  onGoChapter?: (to: ChapterRef) => void;
  /** Mots d'origine sous le texte (spec 55). */
  origin?: ReaderOriginProps;
}

/**
 * Rendu du chapitre en lecture continue : en-tête (infos du livre) puis le texte selon le layout
 * (paragraphe au fil, verset par verset, ou sans numéros). Gère la surbrillance `?v=`, la sélection,
 * le mode focus (atténuation des versets hors sélection), le soulignement des signets, le
 * surlignage, l'indicateur de note et le cluster d'actions au survol (desktop).
 *
 * Phase 5 : décorations signets/notes/surlignage + cluster d'actions (verset du milieu de la
 * sélection) branchées, sur les deux layouts.
 */
/**
 * Entrée d'un verset à l'arrivée sur un chapitre : fondu montant un peu plus vif que l'animation
 * par défaut (380 ms au lieu de 500), décalé de 45 ms par verset et plafonné après le 12ᵉ, pour que
 * le changement de chapitre se voie sans faire attendre la fin d'un long paragraphe.
 */
function verseEntrance(index: number): CSSProperties {
  return {
    animationDelay: `${Math.min(index, 12) * 45}ms`,
    animationDuration: '380ms',
    animationFillMode: 'backwards',
  };
}

export function ReaderContent({
  verses,
  layout,
  maxWCls,
  wrapCls,
  textSizeStyle,
  bookId,
  chapter,
  bookName,
  bookInfo,
  infoOpen,
  onToggleInfo,
  quizzes,
  onNavigateQuiz,
  onQuizSeen,
  findQuestion = null,
  activeVoice = null,
  voiceExit = null,
  voiceErase = 'both',
  onKeepVerse,
  phone = false,
  reduceMotion = false,
  primary,
  highlightSet,
  highlightFirst,
  highlightRef,
  selection,
  coarse,
  focusMode,
  focusActive,
  dimmed,
  handleVerseClick,
  bmIdFor,
  studyColorOf,
  highlightOf,
  hasNote,
  onOpenNote,
  refsCountFor,
  crossRefsMode,
  onOpenRefs,
  isRevised,
  revisionMarksMode = 'always',
  onOpenRevision,
  hover,
  verseActions,
  currentAudioVerse = null,
  isAudioPlaying = false,
  onPlayAudioVerse,
  onToggleAudio,
  onToggleListen,
  audioVerseMode = 'always',
  nextChapter = null,
  prevChapter = null,
  onGoChapter,
  origin,
}: ReaderContentProps) {
  // Texte d'un verset, découpé quand les paroles d'un personnage sont colorées.
  // Les mots d'origine s'effacent le temps des paroles, puis reviennent. À la fermeture, la voix
  // arrêtée (`voiceExit`) reste montée le temps du balayage : chaque mot du passage courant porte
  // sa propre ligne, effacée après un délai selon son rang — les deux extrémités convergent vers
  // le milieu (« des deux côtés ») ou une vague régulière part de la gauche. Le pas s'adapte à
  // l'ampleur du passage pour plafonner la durée totale.
  const voiceText = (v: ChapterVerse) => {
    const ev = activeVoice ?? voiceExit;
    if (!ev) return v.text;
    const erasing = !activeVoice;
    const { voice, passage } = ev;
    const now = v.number >= passage.from && v.number <= passage.to;
    const parts: ReactNode[] = [];
    let at = 0;
    const rest = (to: number) => {
      if (to > at) parts.push(<span key={`r${at}`} className="text-foreground/30">{v.text.slice(at, to)}</span>);
    };
    let wipe: {
      tokensByStart: Map<number, { tokens: string[]; base: number }>;
      words: number;
      step: number;
    } | null = null;
    if (erasing && now) {
      const tokensByStart = new Map<number, { tokens: string[]; base: number }>();
      let words = 0;
      for (const s of voice.spans) {
        if (s.verse !== v.number) continue;
        // `split` avec groupe capture : les mots tombent aux rangs pairs, les espaces aux impairs.
        const tokens = v.text.slice(s.start, s.end).split(/(\s+)/);
        tokensByStart.set(s.start, { tokens, base: words });
        words += Math.ceil(tokens.length / 2);
      }
      if (words > 0) wipe = { tokensByStart, words, step: Math.min(24, 650 / words) };
    }
    for (const s of voice.spans) {
      if (s.verse !== v.number) continue;
      rest(s.start);
      const spoken = v.text.slice(s.start, s.end);
      const w = wipe?.tokensByStart.get(s.start) ?? null;
      if (wipe && w) {
        const { words, step } = wipe;
        w.tokens.forEach((tok, i) => {
          if (i % 2 === 1) {
            parts.push(tok);
            return;
          }
          const r = w.base + i / 2;
          const delay = Math.round((voiceErase === 'single' ? r : Math.min(r, words - 1 - r)) * step);
          parts.push(
            <span
              key={`w${s.start}t${i}`}
              className="box-decoration-clone underline decoration-primary decoration-[2px] underline-offset-4 text-foreground voice-erase-out"
              style={{ animationDelay: `${delay}ms` }}
            >
              {tok}
            </span>,
          );
        });
      } else {
        parts.push(
          <span
            key={s.start}
            data-voice={now ? 'now' : ''}
            className={cn(
              now
                ? 'box-decoration-clone underline decoration-primary decoration-[2px] underline-offset-4 text-foreground'
                : 'text-foreground',
            )}
          >
            {spoken}
          </span>,
        );
      }
      at = s.end;
    }
    rest(v.text.length);
    return parts;
  };
  // Texte d'un verset : simple, ou avec le mot d'origine sous chaque mot (spec 55). La bascule
  // strong → normal (et chaque couche choisie) se fait en fondu, ancre de défilement sur
  // l'élément `[data-verse]` (l'ancre du navigateur garde le verset devant les yeux).
  const verseText = (v: ChapterVerse) => {
    if (activeVoice || voiceExit) return voiceText(v);
    const layers = origin?.layersFor(v.number);
    const data = origin?.byVerse[v.number];
    const originOn = origin != null && layers != null && data != null;
    const layerKey = layers ? `${layers.word ? 'w' : ''}${layers.pron ? 'p' : ''}${layers.num ? 'n' : ''}` : '';
    return (
      <span key={originOn ? `org-${layerKey}` : 'plain'} className="animate-in fade-in duration-300">
        {originOn && data ? (
          <OriginVerseText
            verse={data}
            layers={layers}
            activeWord={origin.activeWord?.verse === v.number ? origin.activeWord.index : null}
            // Question à repérer en cours : toucher un mot répond, comme toucher son verset.
            onWord={(wi) =>
              findQuestion?.hunting
                ? handleVerseClick(verseId(bookId, chapter, v.number))
                : origin.onWord(v.number, wi)
            }
          />
        ) : (
          v.text
        )}
      </span>
    );
  };
  // Explication ouverte sous le verset qui répond (spec 54).
  const answerAt = findQuestion?.answered ? findQuestion.find.showAt : undefined;
  const blocks = useMemo(() => buildBlocks(verses, answerAt), [verses, answerAt]);
  // Pendant la recherche, un verset se choisit aussi au clavier.
  const huntProps = (id: string) =>
    findQuestion?.hunting
      ? {
          tabIndex: 0,
          role: 'button',
          onKeyDown: (e: KeyboardEvent) => {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            e.preventDefault();
            handleVerseClick(id);
          },
        }
      : undefined;
  // Pastille « Et la pomme ? » au bout du verset de l'explication, pour qui lit sans jouer.
  const peekAt = (n: number, spacing: string) =>
    findQuestion && !findQuestion.answered && !findQuestion.hunting && n === findQuestion.find.showAt ? (
      <FindPeek question={findQuestion} className={spacing} />
    ) : null;
  const answerAfter = (block: ReadBlock) =>
    findQuestion && answerAt != null && block.kind === 'paragraph' && block.verses.at(-1)?.number === answerAt ? (
      <FindAnswer question={findQuestion} reduceMotion={reduceMotion} onKeep={(n) => onKeepVerse?.(n)} />
    ) : null;

  // Au moins un verset du chapitre a de l'audio (pilule d'en-tête, spec 37).
  const hasAudio = useMemo(() => verses.some((v) => v.audio), [verses]);

  // Verset du milieu de la sélection (médiane spatiale par numéro de verset) : héberge le cluster
  // d'actions desktop, afin que la bulle s'affiche au milieu de la plage sélectionnée plutôt qu'à
  // une extrémité (ancre/survol). Le positionnement horizontal propre au verset hôte est conservé.
  const middleId = useMemo(() => {
    const sel = verses.filter((v) => selection.isSelected(verseId(bookId, chapter, v.number)));
    if (sel.length === 0) return null;
    const sorted = [...sel].sort((a, b) => a.number - b.number);
    const mid = sorted[Math.floor(sorted.length / 2)];
    return verseId(bookId, chapter, mid.number);
  }, [verses, bookId, chapter, selection.isSelected]);

  // Indicateur de renvois : « always » sur tous, « selection » seulement sur les versets
  // sélectionnés, « never » jamais.
  const showRefsIndicator = (isSel: boolean) =>
    crossRefsMode === 'always' || (crossRefsMode === 'selection' && isSel);

  // Repère « verset révisé » (spec 41) : même logique, masqué en mode focus.
  const showRevision = (n: number, isSel: boolean) =>
    !focusMode &&
    onOpenRevision != null &&
    isRevised?.(n) === true &&
    (revisionMarksMode === 'always' || (revisionMarksMode === 'selection' && isSel));

  const revisionButton = (n: number, spacing: string) => (
    <button
      type="button"
      title="Verset révisé : voir l'avant/après"
      aria-label="Verset révisé : voir l'avant/après"
      onClick={(e) => {
        e.stopPropagation();
        onOpenRevision?.(n);
      }}
      className={cn(
        spacing,
        'inline-flex translate-y-0.5 align-baseline text-muted-foreground/60 transition-colors hover:text-primary',
      )}
    >
      <Icon icon="hugeicons:pencil-edit-02" className="h-3.5 w-3.5" />
    </button>
  );

  return (
    <article
      className={cn(
        'mt-24 px-4 pt-6',
        // Pendant l'écoute, le dock du téléphone porte aussi le lecteur (spec 59) : plus de marge en bas.
        findQuestion?.hunting || activeVoice || voiceExit ? 'pb-72' : currentAudioVerse != null ? 'pb-44' : 'pb-28',
      )}
    >
      <div className={cn('mx-auto', maxWCls)}>
        <BookInfoPanel
          bookName={bookName}
          bookInfo={bookInfo}
          chapter={chapter}
          open={infoOpen}
          onToggle={onToggleInfo}
          quizzes={phone ? undefined : quizzes}
          onNavigateQuiz={onNavigateQuiz}
          onQuizSeen={onQuizSeen}
          hasAudio={hasAudio}
          isAudioPlaying={isAudioPlaying}
          onToggleListen={onToggleListen}
        />

        {origin?.reminder && (
          <div className="mb-6 flex h-11 items-center gap-2 rounded-full bg-foreground/[0.05] pl-4 pr-1 font-sans text-[13px] md:hidden">
            <span aria-hidden className="font-serif text-[16px] text-primary">
              {origin.reminder.glyph}
            </span>
            <span className="min-w-0 flex-1 truncate text-muted-foreground">{origin.reminder.label}</span>
            <button
              type="button"
              onClick={origin.reminder.onChoose}
              className="h-11 rounded-full px-3 font-semibold text-primary transition-colors hover:bg-primary/10"
            >
              Choisir
            </button>
            <button
              type="button"
              onClick={origin.reminder.onHide}
              aria-label="Masquer les mots d'origine"
              className="grid h-11 w-11 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
            >
              <Icon icon="hugeicons:cancel-01" aria-hidden className="h-4 w-4" />
            </button>
          </div>
        )}

        {findQuestion && (
          <FindQuestionCard question={findQuestion} onGoToAnswer={() => goToFindAnswer(reduceMotion)} />
        )}

        {/* Texte du chapitre. La clé change avec le chapitre : le texte est remonté et son entrée
            (fondu montant, verset après verset) rejoue à chaque changement de chapitre ; sans elle,
            les blocs gardaient leurs clés (« p-1 », numéro de verset) et le changement passait inaperçu. */}
        <div key={`${bookId}:${chapter}`} className={cn('gap-10', wrapCls)}>
          {blocks.map((block, bi) =>
            block.kind === 'title' ? (
              <h3
                key={block.key}
                className={cn(
                  'animate-fade-in-up break-after-avoid text-[12px] font-semibold uppercase tracking-widest text-black/50 transition-opacity duration-300 dark:text-white/50',
                  bi === 0 ? 'mb-3 mt-0' : 'mb-3 mt-8',
                  focusActive && 'opacity-10',
                )}
              >
                {block.text}
              </h3>
            ) : layout === 'verses' ? (
              // Affichage verset par verset : numéro en colonne + texte.
              <Fragment key={block.key}>
              <div className="mb-3 break-inside-avoid">
                {block.verses.map((v, vi) => {
                  const isHl = highlightSet.has(v.number);
                  const id = verseId(bookId, chapter, v.number);
                  const isSel = selection.isSelected(id);
                  const annId = bmIdFor(bookId, chapter, v.number);
                  const bmColor = studyColorOf(annId);
                  const hlColor = highlightOf(annId);
                  const noted = hasNote(annId);
                  const refsCount = refsCountFor(v.number);
                  const isAudioCurrent = currentAudioVerse === v.number;
                  // Le feutre s'efface visuellement quand le verset est sélectionné/surbrillance
                  // (fond primaire) pour éviter la superposition de deux fonds.
                  const showHl = hlColor && !((isSel || isHl) && !focusMode);
                  return (
                    <div
                      key={v.number}
                      ref={(el) => {
                        if (v.number === highlightFirst) highlightRef.current = el;
                      }}
                      data-verse={v.number}
                      onClick={() => handleVerseClick(id)}
                      {...huntProps(id)}
                      className={cn(
                        'animate-fade-in-up group relative flex cursor-pointer scroll-mt-24 gap-3 rounded-r px-2 py-0.5 transition-[color,opacity] duration-300',
                        (isSel || isHl) && !focusMode && 'border-l-2 border-primary bg-primary/5',
                        isAudioCurrent && isAudioPlaying && 'verse-playing',
                        dimmed(isSel, isHl) && !isAudioCurrent && 'opacity-10',
                      )}
                      style={verseEntrance(vi)}
                    >
                      {/* Cluster d'actions horizontal, flottant au-dessus du verset du milieu de
                          la sélection. Tactile : remplacé par un cluster fixe global (cf. dock).
                          En focus, le cluster se retire — la pilule Strong flottante prend le
                          relais (spec 17). */}
                      {id === middleId && !coarse && !focusMode && (
                        <div
                          className="absolute bottom-full left-0 z-30 mb-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <VerseActions {...verseActions} />
                        </div>
                      )}
                      <span
                        className={cn(
                          'mt-[6px] min-w-[18px] shrink-0 select-none text-right font-reader text-[12px] font-bold',
                          (isHl || isSel) && !focusMode ? 'text-primary' : 'text-muted-foreground/55',
                        )}
                      >
                        {v.number}
                      </span>
                      <p
                        style={bmColor ? { ...textSizeStyle, textDecorationColor: bmColor } : textSizeStyle}
                        className={cn(
                          'flex-1 select-text font-reader antialiased',
                          (isHl || isSel) && !focusMode ? 'text-primary' : 'text-foreground',
                          bmColor && 'underline decoration-wavy underline-offset-4',
                        )}
                      >
                        <span
                          className={cn(showHl && 'verse-highlight box-decoration-clone')}
                          style={hlColor ? ({ '--hl-color': hlColor } as CSSProperties) : undefined}
                        >
                          {verseText(v)}
                        </span>
                        {noted && (
                          <button
                            type="button"
                            title="Voir la note"
                            aria-label="Voir la note"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenNote(v.number);
                            }}
                            className="ml-1.5 inline-flex translate-y-0.5 text-primary/70 transition-colors hover:text-primary"
                          >
                            <Icon icon="hugeicons:notebook-pen" className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {refsCount > 0 && showRefsIndicator(isSel) && !focusMode && (
                          <button
                            type="button"
                            title={`${refsCount} renvois`}
                            aria-label={`${refsCount} renvois`}
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenRefs(v.number);
                            }}
                            className="ml-1.5 inline-flex translate-y-0.5 items-center gap-0.5 align-baseline text-muted-foreground/60 transition-colors hover:text-primary"
                          >
                            <Icon icon="hugeicons:link-02" className="h-3.5 w-3.5" />
                            <span className="text-[10px] font-semibold tabular-nums">{refsCount}</span>
                          </button>
                        )}
                        {showRevision(v.number, isSel) && revisionButton(v.number, 'ml-1.5')}
                        {v.audio && onPlayAudioVerse && audioVerseMode !== 'never' && (
                          <AAudioVerseButton
                            verseNumber={v.number}
                            isCurrent={isAudioCurrent}
                            isPlaying={isAudioCurrent && isAudioPlaying}
                            onToggle={isAudioCurrent ? () => onToggleAudio?.() : () => onPlayAudioVerse(v.number)}
                            visibility={audioVerseMode === 'selection' ? 'selection' : 'always'}
                            isSelected={isSel}
                            className="ml-1.5"
                          />
                        )}
                        {peekAt(v.number, 'ml-2')}
                      </p>
                    </div>
                  );
                })}
              </div>
              {answerAfter(block)}
              </Fragment>
            ) : (
              // Affichage continu : texte au fil (numéros en exposant, masqués en mode "plain").
              <Fragment key={block.key}>
              <p
                style={textSizeStyle}
                className="mb-4 select-text font-reader text-black antialiased dark:text-white"
              >
                {block.verses.map((v, vi) => {
                  const isHl = highlightSet.has(v.number);
                  const id = verseId(bookId, chapter, v.number);
                  const isSel = selection.isSelected(id);
                  const isAudioCurrent = currentAudioVerse === v.number;
                  // Desktop : survol prolongé. Tactile : masqué — le dock mute en cluster à la place.
                  const canHover = !coarse && isSel;
                  const annId = bmIdFor(bookId, chapter, v.number);
                  const bmColor = studyColorOf(annId);
                  const hlColor = highlightOf(annId);
                  const noted = hasNote(annId);
                  const refsCount = refsCountFor(v.number);
                  const showHl = hlColor && !((isSel || isHl) && !focusMode);
                  return (
                    <span
                      key={v.number}
                      ref={(el) => {
                        if (v.number === highlightFirst) highlightRef.current = el;
                      }}
                      data-verse={v.number}
                      onClick={() => handleVerseClick(id)}
                      {...huntProps(id)}
                      onMouseEnter={isSel ? () => hover.startHoverCluster(id) : undefined}
                      onMouseLeave={isSel ? hover.endHoverCluster : undefined}
                      style={{
                        ...(bmColor ? { textDecorationColor: bmColor } : {}),
                        ...(showHl ? ({ '--hl-color': hlColor } as CSSProperties) : {}),
                        ...verseEntrance(vi),
                      }}
                      className={cn(
                        'animate-fade-in-up group cursor-pointer scroll-mt-24 transition-[color,opacity] duration-300',
                        canHover && 'relative',
                        (isSel || isHl) && !focusMode && 'box-decoration-clone rounded bg-primary/10 px-0.5 text-primary',
                        showHl && 'verse-highlight box-decoration-clone px-0.5',
                        bmColor && 'underline decoration-wavy underline-offset-4',
                        isAudioCurrent && isAudioPlaying && 'verse-playing box-decoration-clone',
                        dimmed(isSel, isHl) && !isAudioCurrent && 'opacity-10',
                      )}
                    >
                      {/* Cluster d'actions : apparaît au survol prolongé (1 s) — ou dès la sélection
                          au clic — d'un verset sélectionné. Hébergé par le verset du milieu de la
                          sélection (médiane), centré au-dessus de lui ; entrée fade-in-up / sortie
                          fade-out-down. Le survol de n'importe quel verset sélectionné l'ouvre. */}
                      {canHover && id === middleId && (
                        <HoverClusterView
                          open={hover.hoverId !== null}
                          className="absolute bottom-full left-1/2 z-30 flex -translate-x-1/2 flex-col items-center pb-1.5"
                          enterClass="animate-pop-in"
                          exitClass="animate-pop-out"
                          onClick={(e) => e.stopPropagation()}
                          onMouseEnter={hover.cancelHide}
                          onMouseLeave={hover.endHoverCluster}
                        >
                          <VerseActions {...verseActions} onMenuToggle={hover.handleClusterMenu} />
                        </HoverClusterView>
                      )}
                      {layout !== 'plain' && (
                        <>
                          <VerseNumber
                            value={v.number}
                            className={cn((isHl || isSel) && !focusMode && 'text-primary')}
                          />{' '}
                        </>
                      )}
                      {verseText(v)}
                      {noted && (
                        <button
                          type="button"
                          title="Voir la note"
                          aria-label="Voir la note"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenNote(v.number);
                          }}
                          className="ml-0.5 inline-flex translate-y-0.5 text-primary/70 transition-colors hover:text-primary"
                        >
                          <Icon icon="hugeicons:notebook-pen" className="h-3.5 w-3.5" />
                        </button>
                      )}
                      {refsCount > 0 && showRefsIndicator(isSel) && (
                        <button
                          type="button"
                          title={`${refsCount} renvois`}
                          aria-label={`${refsCount} renvois`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenRefs(v.number);
                          }}
                          className="ml-0.5 inline-flex translate-y-0.5 items-center gap-0.5 align-baseline text-muted-foreground/60 transition-colors hover:text-primary"
                        >
                          <Icon icon="hugeicons:link-02" className="h-3.5 w-3.5" />
                          <span className="text-[10px] font-semibold tabular-nums">{refsCount}</span>
                        </button>
                      )}
                      {showRevision(v.number, isSel) && revisionButton(v.number, 'ml-0.5')}
                      {v.audio && onPlayAudioVerse && audioVerseMode !== 'never' && (
                        <AAudioVerseButton
                          verseNumber={v.number}
                          isCurrent={isAudioCurrent}
                          isPlaying={isAudioCurrent && isAudioPlaying}
                          onToggle={isAudioCurrent ? () => onToggleAudio?.() : () => onPlayAudioVerse(v.number)}
                          visibility={audioVerseMode === 'selection' ? 'selection' : 'always'}
                          isSelected={isSel}
                        />
                      )}
                      {peekAt(v.number, 'ml-1.5')}{' '}
                    </span>
                  );
                })}
              </p>
              {answerAfter(block)}
              </Fragment>
            ),
          )}
        </div>

        {/* Téléphone : la question au choix vient après la lecture (spec 54). */}
        {phone && !findQuestion && quizzes && quizzes.length > 0 && onNavigateQuiz && !getFindData(quizzes[0].id) && (
          <QuizCard quizzes={quizzes} onNavigate={onNavigateQuiz} onSeen={(id) => onQuizSeen?.(id)} />
        )}

        {onGoChapter && (
          <NextChapterCard
            version={primary.id}
            bookId={bookId}
            next={nextChapter}
            prev={prevChapter}
            onGo={onGoChapter}
          />
        )}

        <VersionCredits versions={[primary]} />
      </div>
    </article>
  );
}

export default ReaderContent;