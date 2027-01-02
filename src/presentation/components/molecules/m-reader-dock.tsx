'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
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
import { DockCarnet } from './m-dock-carnet';
import { VerseActions, type VerseActionsBundle } from './m-verse-actions';
import { DOCK_MORPH, DockPlayerRow, MINI_CHROME_W, type DockPlayer } from './m-dock-player';
import { useHideOnScroll } from '@/src/presentation/hooks/use-hide-on-scroll';
import type { ReaderMode } from '@/src/presentation/lib/reader-helpers';

/** Flèche de chapitre, à l'intérieur de la pastille centrale comme dans l'ancien sélecteur de
 *  chapitre du haut : rond de 44 px (décision spec 44), icône dans la couleur d'accent. */
const DOCK_NAV_BTN =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full text-primary transition-colors hover:bg-primary/10';

interface ReaderDockProps {
  /** Une barre prend la place du dock (question à repérer, spec 54). */
  away?: boolean;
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
  /** Carnet ouvert (spec 48) : bouton « Carnet » mis en évidence. */
  carnetOpen: boolean;
  /** Ouvre le carnet : études, surlignés, notes. */
  onOpenCarnet: () => void;
  /** Téléphone : ouvre la feuille « Texte et affichage » (spec 51). */
  onOpenTextSettings: () => void;
  /** Téléphone : flèches de chapitre au centre du dock (spec 44). */
  canPrev: boolean;
  canNext: boolean;
  goPrev: () => void;
  goNext: () => void;
  /** Écoute en cours (spec 59) : le lecteur devient l'étage du haut du dock. */
  player?: DockPlayer | null;
}

/** Hauteur du dock seul (56 px + 2 × 6 px) : ses coins en font une pilule. */
const DOCK_RADIUS = 34;
/** Coins du bloc lecteur + dock, et de la pilule repliée (44 px de haut). */
const PLAYER_RADIUS = 22;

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
  away = false,
  mode,
  coarse,
  selectionCount,
  strongsOpen,
  verseActions,
  historyPanelOpen,
  toggleHistoryPanel,
  carnetOpen,
  onOpenCarnet,
  onOpenTextSettings,
  canPrev,
  canNext,
  goPrev,
  goNext,
  player = null,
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

  // Lecteur dans le dock (spec 59). En descendant, le bloc ne s'efface plus : il se replie en une
  // pilule (bouton et « Genèse 2:9 »). Largeur et coins passent par des valeurs en pixels pour que
  // le navigateur les anime : c'est ce qui donne l'effet de morphose.
  const collapsed = player != null && hidden;
  const [fullW, setFullW] = useState(0);
  useEffect(() => {
    const measure = () => setFullW(Math.min(window.innerWidth - 24, 448));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);
  const shortRef = useRef<HTMLSpanElement>(null);
  const [shortW, setShortW] = useState(0);
  useLayoutEffect(() => {
    if (shortRef.current) setShortW(shortRef.current.offsetWidth);
  }, [player?.title, player?.verse]);
  // Quand l'écoute s'arrête, l'étage lecteur garde son contenu le temps de se refermer.
  const lastPlayer = useRef(player);
  if (player) lastPlayer.current = player;
  const shownPlayer = player ?? lastPlayer.current;
  const width = player && fullW > 0 ? (collapsed ? Math.min(fullW, shortW + MINI_CHROME_W) : fullW) : undefined;

  if (away) return null;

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
          style={{ width, borderRadius: player ? PLAYER_RADIUS : DOCK_RADIUS }}
          className={cn(
            'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] left-1/2 z-30 flex -translate-x-1/2 flex-col md:hidden',
            GLASS_PILL,
            DOCK_BAR,
            'overflow-hidden transition-[transform,opacity,width,border-radius]',
            DOCK_MORPH,
            // Sans écoute : s'efface en descendant, revient quand le focus y entre.
            !player && 'focus-within:translate-y-0 focus-within:opacity-100',
            hidden && !player && 'pointer-events-none translate-y-[calc(100%+28px)] opacity-0',
            pickerOpen && 'pointer-events-none !translate-y-[calc(100%+28px)] !opacity-0',
          )}
        >
          {/* Étage lecteur (spec 59) : s'ouvre quand l'écoute commence, se referme quand elle s'arrête. */}
          <div
            inert={!player}
            className={cn(
              'grid transition-[grid-template-rows,opacity]',
              DOCK_MORPH,
              player ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              {shownPlayer && <DockPlayerRow player={shownPlayer} collapsed={collapsed} shortRef={shortRef} />}
            </div>
          </div>
          {/* Étage dock : se referme dans la pilule quand on descend pendant l'écoute. */}
          <div
            inert={collapsed}
            className={cn(
              'grid transition-[grid-template-rows,opacity]',
              DOCK_MORPH,
              collapsed ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100',
            )}
          >
          <div className="min-h-0 overflow-hidden">
          {shownPlayer && (
            <div
              aria-hidden
              className={cn('mx-3 h-px bg-white/[8%] transition-opacity', DOCK_MORPH, player ? 'opacity-100' : 'opacity-0')}
            />
          )}
          <span
            style={{ minWidth: player && fullW > 0 ? fullW : undefined }}
            className="animate-fade-in-up flex w-full items-center px-1.5 py-1.5"
          >
            <DockCarnet active={carnetOpen || historyPanelOpen} onOpen={onOpenCarnet} />
            {/* Zone centrale (spec 44) : ‹ Rechercher › réunis dans une même pastille, un ton plus
                clair que le dock. Au survol de « Rechercher », c'est toute la pastille qui se teinte,
                chevrons compris : pas de pilule dans la pilule. Flèches de 44 px, icône seule avec un nom accessible. */}
            <span
              role="group"
              aria-label="Chapitre et recherche"
              className="mx-1 flex h-14 min-w-0 flex-1 items-center rounded-full bg-foreground/[0.08] px-1.5 transition-colors has-[[data-dock-search]:hover]:bg-primary/10"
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
                data-dock-search
                onClick={() => window.dispatchEvent(new Event('bym:open-search'))}
                className="flex h-14 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full text-foreground transition-colors hover:text-primary"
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
          </div>
          </div>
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
          <div className="flex w-full flex-col">
            {/* Téléphone (spec 59) : l'étage lecteur reste au-dessus de la barre de sélection. */}
            {player && (
              <div className="md:hidden">
                <DockPlayerRow player={player} />
                <div aria-hidden className="mx-3 h-px bg-white/[8%]" />
              </div>
            )}
            <div data-verse-panel className="animate-fade-in-up flex w-full items-center">
              <VerseActions bare {...verseActions} />
            </div>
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
            {/* Carnet (spec 48) : études, surlignés et notes au même endroit. Raccourcis B, N et F
                (gérés par useReaderShortcuts) : études, notes, étude « Favoris ». */}
            <FloatingButton active={carnetOpen} title="Mon carnet (B)" aria-label="Mon carnet" onClick={onOpenCarnet}>
              <Icon icon="hugeicons:notebook-02" className="h-[18px] w-[18px]" />
            </FloatingButton>
          </>
        )}
      </div>
    </>
  );
}

export default ReaderDock;