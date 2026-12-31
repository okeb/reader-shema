'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  FloatingButton,
  DOCK_ACTION_BTN,
  DOCK_ACTION_ICON,
  DOCK_ACTION_LABEL,
  DOCK_BAR,
  GLASS_PILL,
} from '@/src/presentation/components/atoms/a-floating-button';
import { ReadingSettings } from './m-reading-settings';
import { VersionPicker } from './m-version-picker';
import { DockOverflow } from './m-dock-overflow';
import { DockCarnet } from './m-dock-carnet';
import { VerseActions, type VerseActionsBundle } from './m-verse-actions';
import { useHideOnScroll } from '@/src/presentation/hooks/use-hide-on-scroll';
import type { ReaderMode } from '@/src/presentation/lib/reader-helpers';

/** Flèche de chapitre, à l'intérieur de la pastille centrale comme dans l'ancien sélecteur de
 *  chapitre du haut : rond de 44 px (décision spec 44), icône dans la couleur d'accent. */
const DOCK_NAV_BTN =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary transition-colors hover:bg-primary/10';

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
  // Le choix de la version ouvert (spec 57) fait s'effacer le dock jusqu'à sa fermeture.
  const [pickerOpen, setPickerOpen] = useState(false);
  useEffect(() => {
    const onPicker = (e: Event) => setPickerOpen(Boolean((e as CustomEvent<{ open: boolean }>).detail?.open));
    window.addEventListener('bym:dock-away', onPicker);
    return () => window.removeEventListener('bym:dock-away', onPicker);
  }, []);
  const arrows = mode === 'read';

  return (
    <>
      {/* Téléphone (spec 44) : Carnet · ‹ · Rechercher · › · Texte, dans le style de la barre de
          sélection de verset (même surface, mêmes boutons, mêmes libellés, même entrée). S'efface
          en descendant, revient en remontant, en fin de chapitre et quand le focus y entre. */}
      {!clusterMode && (
        <nav
          aria-label="Lecture"
          aria-hidden={pickerOpen || undefined}
          inert={pickerOpen}
          className={cn(
            'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] left-1/2 z-30 flex -translate-x-1/2 md:hidden',
            GLASS_PILL,
            DOCK_BAR,
            // Pilule : ses bouts suivent les ronds de Carnet et Texte (56 px + 6 px de marge).
            'rounded-full',
            'transition-[transform,opacity] duration-300 ease-out focus-within:translate-y-0 focus-within:opacity-100',
            hidden && 'pointer-events-none translate-y-[calc(100%+28px)] opacity-0',
            pickerOpen && 'pointer-events-none !translate-y-[calc(100%+28px)] !opacity-0',
          )}
        >
          <span className="animate-fade-in-up flex w-full items-center px-1.5 py-1.5">
            <DockCarnet
              bookmarkPanelOpen={bookmarkPanelOpen}
              toggleBookmarkPanel={toggleBookmarkPanel}
              notesPanelOpen={notesPanelOpen}
              toggleNotesPanel={toggleNotesPanel}
              historyPanelOpen={historyPanelOpen}
              toggleHistoryPanel={toggleHistoryPanel}
              onOpenFavorites={onOpenFavorites}
            />
            {/* Zone centrale (spec 44) : ‹ Rechercher › réunis dans une même pastille, un ton plus
                clair que le dock. Flèches de 44 px, icône seule avec un nom accessible. */}
            <span
              role="group"
              aria-label="Chapitre et recherche"
              className="mx-1 flex h-14 min-w-0 flex-1 items-center rounded-full bg-foreground/[0.08] px-1.5"
            >
              {arrows && (
                <button
                  type="button"
                  aria-label="Chapitre précédent"
                  aria-disabled={!canPrev}
                  onClick={() => canPrev && goPrev()}
                  className={cn(DOCK_NAV_BTN, !canPrev && 'pointer-events-none opacity-30')}
                >
                  <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
                </button>
              )}
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('bym:open-search'))}
                className="flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
              >
                <Icon icon="hugeicons:search-01" aria-hidden className="h-[18px] w-[18px] shrink-0" />
                <span className="truncate font-sans text-sm font-semibold">Rechercher</span>
              </button>
              {arrows && (
                <button
                  type="button"
                  aria-label="Chapitre suivant"
                  aria-disabled={!canNext}
                  onClick={() => canNext && goNext()}
                  className={cn(
                    DOCK_NAV_BTN,
                    !canNext && 'pointer-events-none opacity-30',
                    canNext && atEnd && 'bg-primary text-primary-foreground hover:bg-primary',
                  )}
                >
                  <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-5 w-5" />
                </button>
              )}
            </span>
            <button
              type="button"
              onClick={onOpenTextSettings}
              className={cn(DOCK_ACTION_BTN, 'w-14 flex-none rounded-full hover:bg-primary/10')}
            >
              <Icon icon="hugeicons:text-font" aria-hidden className={DOCK_ACTION_ICON} />
              <span className={DOCK_ACTION_LABEL}>Texte</span>
            </button>
          </span>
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
            ? DOCK_BAR
            : 'overflow-x-auto rounded-full px-1.5 py-1',
          // Une feuille s'ouvre depuis le panneau du verset (Comparer, Étude) : il glisse d'abord vers le bas.
          clusterMode && 'transition-[transform,opacity] duration-300 ease-out',
          clusterMode && pickerOpen && 'pointer-events-none translate-y-[calc(100%+28px)] opacity-0',
        )}
      >
        {clusterMode ? (
          <div data-verse-panel className="animate-fade-in-up flex w-full items-center">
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