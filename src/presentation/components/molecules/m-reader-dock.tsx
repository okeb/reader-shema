'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  FloatingButton,
  GLASS_PILL,
  SELECTION_SURFACE,
} from '@/src/presentation/components/atoms/a-floating-button';
import { ReadingSettings } from './m-reading-settings';
import { VersionPicker } from './m-version-picker';
import { DockOverflow } from './m-dock-overflow';
import { VerseActions, type VerseActionsBundle } from './m-verse-actions';
import { useHideOnScroll } from '@/src/presentation/hooks/use-hide-on-scroll';
import type { ReaderMode } from '@/src/presentation/lib/reader-helpers';

interface ReaderDockProps {
  mode: ReaderMode;
  /** Pointeur tactile : le dock mute en cluster d'actions quand des versets sont sélectionnés. */
  coarse: boolean;
  selectionCount: number;
  strongsOpen: boolean;
  /** Faisceau de props du cluster d'actions (variante tactile). */
  verseActions: VerseActionsBundle;
  /** Panneau Historique ouvert → bouton Historique mis en évidence. */
  historyPanelOpen: boolean;
  toggleHistoryPanel: () => void;
  /** Panneau Signets ouvert (bouton groupé « actif »). */
  bookmarkPanelOpen: boolean;
  toggleBookmarkPanel: () => void;
  /** Panneau « Mes notes » ouvert (bouton groupé « actif »). */
  notesPanelOpen: boolean;
  toggleNotesPanel: () => void;
  /** Navigue vers la page dédiée Favoris. */
  onOpenFavorites: () => void;
  /** Téléphone : ouvre la feuille « Texte et affichage » (spec 51). */
  onOpenTextSettings: () => void;
  /** Téléphone : flèches de chapitre au centre du dock (spec 44). */
  canPrev: boolean;
  canNext: boolean;
  goPrev: () => void;
  goNext: () => void;
}

/** Zone libellée du dock du téléphone (Carnet, Aa Texte) : 58 × 50 px. */
const TAB =
  'flex h-[50px] w-[58px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-3xl text-[12px] font-medium transition-colors hover:bg-white/10';
/** Flèche de chapitre : 44 × 50 px (zone tactile d'au moins 44 px, décision spec 44). */
const NAV = 'grid h-[50px] w-11 shrink-0 place-items-center rounded-[25px] transition-colors';

/**
 * Dock d'outils façon dock macOS : barre horizontale centrée en bas, relief porté par le conteneur
 * (boutons plats). Sur tactile, il mute en cluster d'actions contextuel quand des versets sont
 * sélectionnés (au lieu d'une 2ᵉ pilule flottante).
 *
 * Miroir du modèle (`components/molecules/m-reader-dock.tsx`) : sélecteur de version (lecture
 * continue), historique, réglages de lecture, outils personnels regroupés (Signets / Notes /
 * Favoris), et loupe mobile. Le thème et l'aide vivent dans la topbar ; le Strong s'ouvre depuis le
 * cluster d'actions de verset ; le mode focus se règle depuis les réglages (ou `s`).
 */
export function ReaderDock({
  mode,
  coarse,
  selectionCount,
  strongsOpen,
  verseActions,
  historyPanelOpen,
  toggleHistoryPanel,
  bookmarkPanelOpen,
  toggleBookmarkPanel,
  notesPanelOpen,
  toggleNotesPanel,
  onOpenFavorites,
  onOpenTextSettings,
  canPrev,
  canNext,
  goPrev,
  goNext,
}: ReaderDockProps) {
  // En mode cluster (tactile + sélection), le dock héberge les actions de verset dont les popovers
  // (couleur de surlignage, sélecteur de signet) s'ouvrent vers le haut : on désactive le clipping
  // (`overflow-x-auto` rend aussi `overflow-y` clipant) sinon ils sont coupés. Le clipping ne sert
  // qu'à la barre d'outils complète (défilement horizontal).
  const clusterMode = coarse && selectionCount > 0 && !strongsOpen;
  const { hidden, atEnd } = useHideOnScroll(!clusterMode);
  const arrows = mode === 'read';

  return (
    <>
      {/* Téléphone (spec 44) : trois zones, Carnet · ‹ Rechercher › · Aa Texte. S'efface en descendant,
          revient en remontant, en fin de chapitre et quand le focus y entre. */}
      {!clusterMode && (
        <nav
          aria-label="Lecture"
          className={cn(
            'fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+12px)] z-30 flex items-center gap-1 rounded-[34px] p-2 md:hidden',
            'bg-[#1d1b1a] text-[#f6f2ee] shadow-[0_10px_30px_rgba(0,0,0,0.25)] dark:bg-[#2d2a28]',
            'transition-transform duration-[250ms] ease-out focus-within:translate-y-0',
            hidden && 'translate-y-[130px]',
          )}
        >
          <DockOverflow
            variant="carnet"
            triggerClassName={TAB}
            bookmarkPanelOpen={bookmarkPanelOpen}
            toggleBookmarkPanel={toggleBookmarkPanel}
            notesPanelOpen={notesPanelOpen}
            toggleNotesPanel={toggleNotesPanel}
            onOpenFavorites={onOpenFavorites}
            historyPanelOpen={historyPanelOpen}
            toggleHistoryPanel={toggleHistoryPanel}
          />
          <div className="flex min-w-0 flex-1 rounded-[25px] bg-white/[0.13]">
            {arrows && (
              <button
                type="button"
                aria-label="Chapitre précédent"
                aria-disabled={!canPrev}
                onClick={() => canPrev && goPrev()}
                className={cn(NAV, canPrev ? 'text-primary hover:bg-white/10' : 'cursor-default text-white/25')}
              >
                <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-[22px] w-[22px]" />
              </button>
            )}
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('bym:open-search'))}
              className="flex h-[50px] min-w-0 flex-1 items-center justify-center rounded-[25px] text-[15px] font-semibold"
            >
              Rechercher
            </button>
            {arrows && (
              <button
                type="button"
                aria-label="Chapitre suivant"
                aria-disabled={!canNext}
                onClick={() => canNext && goNext()}
                className={cn(
                  NAV,
                  !canNext
                    ? 'cursor-default text-white/25'
                    : atEnd
                      ? 'bg-primary text-primary-foreground'
                      : 'text-primary hover:bg-white/10',
                )}
              >
                <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-[22px] w-[22px]" />
              </button>
            )}
          </div>
          <button type="button" onClick={onOpenTextSettings} aria-label="Texte et affichage" className={TAB}>
            <span aria-hidden className="font-serif text-[19px] font-bold leading-[22px]">
              Aa
            </span>
            <span aria-hidden>Texte</span>
          </button>
        </nav>
      )}

      {/* Ordinateur (et cluster de sélection tactile) : dock d'origine. */}
      <div
        className={cn(
          !clusterMode && 'max-md:hidden',
          'fixed bottom-5 left-1/2 z-30 flex max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-center gap-1',
          GLASS_PILL,
          'border border-foreground/5',
          // Sélection : barre d'actions sur deux lignes, sur toute la largeur (cibles tactiles larges),
          // toujours sombre même en mode clair (SELECTION_SURFACE).
          clusterMode
            ? cn(SELECTION_SURFACE, 'w-[calc(100vw-1.5rem)] max-w-md overflow-visible rounded-[22px]')
            : 'overflow-x-auto rounded-full px-1.5 py-1',
        )}
      >
        {clusterMode ? (
          <div className="animate-fade-in-up flex w-full items-center">
            <VerseActions bare {...verseActions} />
          </div>
        ) : (
          <>
            {/* Sélecteur de version + comparaison (vue parallèle) — lecture continue uniquement. */}
            {mode === 'read' && (
              <>
                <VersionPicker />
                <span className="mx-0.5 h-6 w-px bg-border" />
              </>
            )}
            {/* Historique — reprise manuelle (chapitres récents). Placé en tête du cluster (utile en
                premier), Favoris est déplacé en fin (page dédiée). */}
            <FloatingButton active={historyPanelOpen} title="Historique (H)" onClick={toggleHistoryPanel}>
              <Icon icon="hugeicons:clock-01" className="h-[18px] w-[18px]" />
            </FloatingButton>
            {/* Réglages de lecture : police, taille, interligne, largeur, fond, disposition,
                colonnes, renvois, mode focus — panneau unique. Disposition cachée hors lecture
                (mode refs = cartes, pas de mise en page). */}
            <ReadingSettings showLayout={mode === 'read'} />
            {/* Outils personnels regroupés (Signets + Notes + Favoris) derrière un seul déclencheur,
                sur le modèle du menu « Plus d'actions » du cluster de verset. Raccourcis B/N/F
                inchangés (gérés par useReaderShortcuts). */}
            <DockOverflow
              bookmarkPanelOpen={bookmarkPanelOpen}
              toggleBookmarkPanel={toggleBookmarkPanel}
              notesPanelOpen={notesPanelOpen}
              toggleNotesPanel={toggleNotesPanel}
              onOpenFavorites={onOpenFavorites}
            />
          </>
        )}
      </div>
    </>
  );
}

export default ReaderDock;