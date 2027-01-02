'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_PILL,
  DOCK_PILL_ACTIVE,
  DOCK_PILL_IDLE,
  DOCK_SHEET,
  GLASS_PILL,
  TOPBAR_PILL_DARK,
} from '@/src/presentation/components/atoms/a-floating-button';
import { useActiveVersion } from '@/src/presentation/stores/active-version.store';
import { dockAway, openAfterDock } from '@/src/presentation/lib/dock-away';
import { BIBLE_VERSIONS, otherVersions, type BibleVersion } from '@/src/shared/constants/bible-versions';
import { getVersionImage } from '@/src/shared/constants/version-images';
import { BottomSheet } from './m-bottom-sheet';

interface VersionPickerProps {
  /**
   * `dock` (défaut, ordinateur) : pastille du dock et menu flottant. `sheet` (mobile, spec 43) :
   * pastille de la barre du haut, qui ouvre une feuille montrant le même verset dans chaque version.
   */
  variant?: 'dock' | 'sheet';
}

/**
 * Pastille libellée du dock : choisit la version primaire et active la vue parallèle
 * (« Comparer avec… »). Le panneau est rendu dans un portail et positionné au-dessus du bouton,
 * car le dock applique `overflow-x-auto` (qui rend `overflow-y` clipant) — un dropdown `absolute`
 * y serait rogné. Lit/écrit dans le store `useActiveVersion` (primaire + comparaison).
 *
 * Porté de l'ancien `components/molecules/m-version-picker.tsx`.
 */
export function VersionPicker({ variant = 'dock' }: VersionPickerProps = {}) {
  if (variant === 'sheet') return <VersionSheetPicker />;
  return <VersionMenuPicker />;
}

/** Variante ordinateur : pastille du dock + menu flottant (comportement d'origine). */
function VersionMenuPicker() {
  const { primary, compare, setPrimary, setCompare } = useActiveVersion();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ left: number; bottom: number } | null>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const el = btnRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      // Ancrage à gauche du bouton : le panneau s'étend vers la droite (le bouton version est en début
      // de dock, un centrage le ferait déborder à gauche sur mobile). Garde contre le débordement
      // droit sur écran étroit : décale le panneau pour qu'il reste dans la fenêtre.
      const margin = 8;
      const panelW = Math.min(256, window.innerWidth - 2 * margin); // w-64, plafonné par le viewport
      let left = r.left;
      const maxLeft = window.innerWidth - panelW - margin;
      if (left > maxLeft) left = Math.max(margin, maxLeft);
      if (left < margin) left = margin;
      setCoords({ left, bottom: window.innerHeight - r.top + 8 });
    };
    update();
    window.addEventListener('resize', update);
    window.addEventListener('scroll', update, true);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('scroll', update, true);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const comparables = otherVersions(primary.id);

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        title="Version & comparaison"
        aria-label="Version & comparaison"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'flex h-11 shrink-0 items-center gap-1.5 rounded-xl px-3 text-foreground transition-colors hover:bg-primary/10 hover:text-primary',
          open && 'bg-primary/10 text-primary',
        )}
      >
        <Icon icon="hugeicons:book-02" className="h-[18px] w-[18px] shrink-0" />
        <span className="text-[13px] font-semibold">{primary.shortLabel}</span>
        {compare && (
          <span className="rounded bg-primary/10 px-1 text-[11px] font-semibold text-primary">
            +{compare.shortLabel}
          </span>
        )}
        <Icon
          icon="hugeicons:arrow-down-01"
          className={cn('h-3.5 w-3.5 shrink-0 transition-transform', open && 'rotate-180')}
        />
      </button>

      {open &&
        coords &&
        createPortal(
          <div
            ref={panelRef}
            style={{ position: 'fixed', left: coords.left, bottom: coords.bottom }}
            className={cn('z-50 w-64 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl p-1 shadow-lg', GLASS_PILL)}
          >
            {/* Version primaire */}
            <p className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
              Version
            </p>
            {BIBLE_VERSIONS.map((v) => {
              if (v.comingSoon) {
                return (
                  <div
                    key={v.id}
                    aria-disabled
                    title="Bientôt disponible"
                    className="flex w-full cursor-not-allowed items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-muted-foreground/50"
                  >
                    <span className="truncate">{v.label}</span>
                    <span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                      Bientôt
                    </span>
                  </div>
                );
              }
              const active = v.id === primary.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => {
                    setPrimary(v.id);
                    setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-primary/10',
                    active ? 'text-primary' : 'text-foreground',
                  )}
                >
                  <span className="truncate">{v.label}</span>
                  {active && <Icon icon="hugeicons:tick-02" className="h-4 w-4 shrink-0" />}
                </button>
              );
            })}

            {/* Comparaison (vue parallèle) */}
            <div className="my-1 h-px bg-border" />
            <p className="px-2 pb-1 pt-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground/70">
              Comparer avec…
            </p>
            {comparables.map((v) => {
              const active = compare?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => {
                    setCompare(active ? null : v.id);
                    if (!active) setOpen(false);
                  }}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors hover:bg-primary/10',
                    active ? 'text-primary' : 'text-foreground',
                  )}
                >
                  <span className="truncate">{v.label}</span>
                  <Icon icon={active ? 'hugeicons:tick-02' : 'hugeicons:add-01'} className="h-4 w-4 shrink-0" />
                </button>
              );
            })}
            {compare && (
              <button
                type="button"
                onClick={() => {
                  setCompare(null);
                  setOpen(false);
                }}
                className="mt-0.5 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] text-muted-foreground transition-colors hover:bg-primary/10 hover:text-foreground"
              >
                <Icon icon="hugeicons:cancel-01" className="h-4 w-4 shrink-0" />
                Arrêter la comparaison
              </button>
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

/** Une version dans la feuille : nom, sigle, le verset cité dans cette version, coche si active. */
function VersionRow({
  version,
  active,
  onPick,
}: {
  version: BibleVersion;
  active: boolean;
  onPick: () => void;
}) {
  const image = getVersionImage(version.id);
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onPick}
      className={cn(
        'flex w-full items-start gap-3.5 rounded-[14px] px-2.5 py-3 text-left transition-colors hover:bg-primary/10',
        active && 'bg-primary/10',
      )}
    >
      {/* Couverture de la Bible à gauche, sa présentation à droite (spec 57). Sans image, un
          rectangle gris de même taille garde la même mise en page pour toutes les versions. */}
      {image ? (
        <img
          src={image}
          alt={`Couverture : ${version.label}`}
          width={72}
          height={104}
          loading="lazy"
          className="h-[104px] w-[72px] shrink-0 rounded-md object-cover shadow-[0_2px_6px_rgba(0,0,0,0.35)]"
        />
      ) : (
        <span aria-hidden className="h-[104px] w-[72px] shrink-0 rounded-md bg-foreground/[0.08]" />
      )}
      {/* Hiérarchie : le nom domine, le sigle et la présentation restent discrets. */}
      <span className="min-w-0 flex-1 pt-0.5">
        <span className={cn('block text-[17px] font-semibold leading-snug', active && 'text-primary')}>
          {version.label}
        </span>
        <span className="mt-0.5 block font-sans text-[11px] font-medium tracking-wide text-muted-foreground">
          {version.shortLabel}
        </span>
        <span className="mt-2 block space-y-0.5 font-sans text-[13px] leading-snug text-muted-foreground">
          {version.about.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </span>
      </span>
      <Icon
        icon="hugeicons:tick-02"
        aria-hidden
        className={cn('mt-0.5 h-[22px] w-[22px] shrink-0 text-primary', !active && 'opacity-0')}
      />
    </button>
  );
}

/**
 * Variante mobile (specs 43 et 51) : la version lue s'affiche en haut à droite ; la toucher ouvre
 * une feuille où chaque version montre sa couverture et sa présentation (spec 57), avec une coche
 * sur la version active, puis « Comparer avec… ».
 */
function VersionSheetPicker() {
  const { primary, compare, setPrimary, setCompare } = useActiveVersion();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const usable = BIBLE_VERSIONS.filter((v) => !v.comingSoon);

  // Pendant le choix de la version, le dock du bas s'efface et la feuille prend sa place (spec 57).
  // À l'ouverture, le dock descend d'abord, puis la feuille monte ; à la fermeture, la feuille
  // glisse vers le bas, puis le dock remonte (onExited).
  const openTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(openTimer.current), []);
  const openSheet = () => {
    if (open) return;
    window.clearTimeout(openTimer.current);
    openTimer.current = openAfterDock(() => setOpen(true));
  };
  useEffect(() => () => dockAway(false), []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`Version : ${primary.label}${compare ? `, comparée avec ${compare.label}` : ''}`}
        onClick={openSheet}
        className={cn(
          'glass group flex shrink-0 items-center rounded-full bg-foreground/[0.02] p-1 backdrop-blur-xl',
          TOPBAR_PILL_DARK,
        )}
      >
        {/* Mêmes proportions que le sélecteur de livre du centre (hauteur, taille du texte). */}
        <span className="flex items-center gap-1.5 whitespace-nowrap rounded-lg px-4 py-1.5 transition-colors group-hover:bg-primary/5">
          <span className="text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
            {primary.shortLabel}
          </span>
          {compare && <span className="text-xs font-semibold text-primary">+{compare.shortLabel}</span>}
          <Icon
            icon="hugeicons:arrow-down-01"
            aria-hidden
            className={cn('h-3.5 w-3.5 shrink-0 text-muted-foreground/60 transition-transform', open && 'rotate-180')}
          />
        </span>
      </button>

      <BottomSheet
        open={open}
        onClose={close}
        title="Version"
        onExited={() => dockAway(false)}
        className={DOCK_SHEET}
      >
        <div className="flex flex-col gap-y-2">
          {usable.map((v) => (
            <VersionRow
              key={v.id}
              version={v}
              active={v.id === primary.id}
              onPick={() => {
                setPrimary(v.id);
                close();
              }}
            />
          ))}
        </div>

        <hr className="mx-2.5 mt-1 border-0 border-t border-white/[8%]" />
        <p className="mx-2.5 mb-2 mt-4 text-[15px] font-semibold">Comparer avec…</p>
        <div className="mx-2.5 flex flex-wrap gap-2">
          {otherVersions(primary.id).map((v) => {
            const active = compare?.id === v.id;
            return (
              <button
                key={v.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setCompare(active ? null : v.id);
                  close();
                }}
                className={cn(DOCK_PILL, active ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
              >
                {v.label}
              </button>
            );
          })}
        </div>
        {compare && (
          <button
            type="button"
            onClick={() => {
              setCompare(null);
              close();
            }}
            className="mx-2.5 mt-3 min-h-11 rounded-full font-semibold text-primary transition-colors"
          >
            Arrêter la comparaison
          </button>
        )}
      </BottomSheet>
    </>
  );
}

export default VersionPicker;