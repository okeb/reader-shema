'use client';

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_MENU,
  DOCK_MENU_ITEM,
  GLASS_PILL,
  SELECTION_SURFACE,
} from '@/src/presentation/components/atoms/a-floating-button';
import { PortalPopover } from '@/src/presentation/components/atoms/a-portal-popover';
import { HIGHLIGHT_COLORS } from '@/src/domain/entities';

/** Nom de chaque feutre, pour les lecteurs d'écran (la couleur seule ne dit rien). */
const HIGHLIGHT_NAMES: Record<string, string> = {
  '#eab308': 'jaune',
  '#f97316': 'orange',
  '#8b5cf6': 'violet',
  '#10b981': 'vert',
  '#ef4444': 'rouge',
  '#3b82f6': 'bleu',
  '#ec4899': 'rose',
};
export const highlightName = (c: string) => HIGHLIGHT_NAMES[c] ?? c;

/** Teinte claire d'une pastille de feutre, comme sur le papier. */
const swatchTint = (c: string) => `color-mix(in srgb, ${c} 45%, white)`;

export interface VerseActionsProps {
  /** Nombre de versets sélectionnés. */
  count: number;
  /** Référence lisible de la sélection (« Marc 2:4-5 », « Marc 2:3, 5 »). */
  reference?: string;
  /** Copier : le verset, le lien, ou le partage natif (menu de l'icône « copier »). */
  linkCopied?: boolean;
  onCopyLink?: () => void;
  verseCopied?: boolean;
  onCopyVerse?: () => void;
  shared?: boolean;
  onShare?: () => void;
  onClear: () => void;
  // --- Comprendre ---
  /** Langue d'origine du passage : « Grec » (Nouveau Testament) ou « Hébreu ». */
  originalLanguage?: 'Grec' | 'Hébreu';
  /** Ouvre les mots d'origine (concordance Strong) ; absent si la version n'en a pas. */
  onStrongs?: () => void;
  strongsOpen?: boolean;
  /** Le verset dans chaque version, mots différents soulignés. */
  onCompare?: () => void;
  /** Renvois du verset ; absent s'il n'en a pas. */
  onCrossRefs?: () => void;
  // --- Surligner ---
  /** Une couleur surligne puis ferme le panneau ; la couleur déjà active retire le surlignage. */
  onHighlight?: (color: string) => void;
  /** Couleur commune à la sélection (pastille cochée), sinon null. */
  highlightColor?: string | null;
  // --- Garder ---
  /** Note du passage ; absent si les versets choisis ne se suivent pas. */
  onNote?: () => void;
  hasNote?: boolean;
  /** Ranger dans une ou plusieurs études. */
  onStudy?: () => void;
  /** Nombre d'études qui contiennent déjà toute la sélection. */
  studyCount?: number;
  /** Notifie le parent à l'ouverture/fermeture d'un menu (pour épingler le cluster). */
  onMenuToggle?: (open: boolean) => void;
  /** Panneau du téléphone (dans le dock) plutôt que pilule flottante. */
  bare?: boolean;
  className?: string;
}

/**
 * Faisceau de props du panneau, construit une fois côté lecteur et propagé à chaque usage de
 * `VerseActions`.
 */
export type VerseActionsBundle = Omit<VerseActionsProps, 'bare' | 'className' | 'onMenuToggle'>;

/** Bouton de la pilule (ordinateur) : icône et mot court dessous. */
const PILL_BTN =
  'flex h-11 min-w-[54px] flex-col items-center justify-center gap-1 rounded-xl px-1.5 text-foreground transition-colors hover:bg-primary/10 hover:text-primary';
const PILL_LABEL = 'whitespace-nowrap font-sans text-[10px] font-medium leading-none';

/** Tuile « Comprendre » du panneau (téléphone) : icône au-dessus du mot. */
const PANEL_TILE =
  'flex h-[68px] min-w-0 flex-1 flex-col items-center justify-center gap-1.5 rounded-2xl bg-foreground/[0.1] px-1 font-sans text-[14px] font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary';

/** Pastille « Garder » du panneau (téléphone) : icône et mot sur une ligne. */
const PANEL_BTN =
  'flex h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-foreground/[0.1] px-4 font-sans text-[15px] font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary';

/** Titre de groupe du panneau. */
const GROUP_TITLE = 'shrink-0 font-sans text-[15px] text-muted-foreground';

/** Icône ronde de 44 px de l'en-tête (copier, fermer). */
const HEAD_BTN =
  'grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary';

/** Lettre de la langue d'origine (α / א), plus parlante qu'une icône. */
function OriginGlyph({ lang, className }: { lang: 'Grec' | 'Hébreu'; className?: string }) {
  return (
    <span aria-hidden className={cn('font-serif font-semibold leading-none', className)}>
      {lang === 'Grec' ? 'α' : 'א'}
    </span>
  );
}

/**
 * Panneau d'actions de la sélection (spec 47), en trois groupes :
 *  - **Comprendre** : mots d'origine (Grec ou Hébreu), Comparer, Renvois ;
 *  - **Surligner** : six pastilles, sans nom visible (nom pour les lecteurs d'écran, coche sur
 *    l'active) ;
 *  - **Garder** : Noter (versets qui se suivent seulement) et Étude.
 * En tête, la référence de la sélection, l'icône « copier » (copier le verset, le lien, partager)
 * et X. Deux formes : panneau du téléphone (`bare`, dans le dock) et pilule flottante (ordinateur).
 */
export function VerseActions({
  count,
  reference,
  linkCopied = false,
  onCopyLink,
  verseCopied = false,
  onCopyVerse,
  shared = false,
  onShare,
  onClear,
  originalLanguage = 'Grec',
  onStrongs,
  strongsOpen = false,
  onCompare,
  onCrossRefs,
  onHighlight,
  highlightColor = null,
  onNote,
  hasNote = false,
  onStudy,
  studyCount = 0,
  onMenuToggle,
  bare = false,
  className,
}: VerseActionsProps) {
  // Empêche le clic de re-basculer le verset situé sous le panneau.
  const stop = (fn: () => void) => (e: MouseEvent) => {
    e.stopPropagation();
    fn();
  };
  const versesLabel = `${count} verset${count > 1 ? 's' : ''}`;

  const [sendOpen, setSendOpen] = useState(false);
  const sendRef = useRef<HTMLSpanElement>(null);
  const hasSend = !!onCopyLink || !!onCopyVerse || !!onShare;
  const copied = linkCopied || verseCopied || shared;

  // Épingle le cluster tant que le menu « copier » est ouvert (transitions seulement : un
  // `onMenuToggle(false)` au montage fermerait le cluster aussitôt, spec 12).
  const prevOpen = useRef(false);
  useEffect(() => {
    if (sendOpen === prevOpen.current) return;
    prevOpen.current = sendOpen;
    onMenuToggle?.(sendOpen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sendOpen]);

  const sendItem = (label: string, icon: string, done: boolean, run: () => void) => (
    <button
      type="button"
      role="menuitem"
      onClick={stop(() => {
        run();
        setSendOpen(false);
      })}
      className={cn(DOCK_MENU_ITEM, done && 'text-primary')}
    >
      <Icon
        icon={done ? 'hugeicons:checkmark-circle-02' : icon}
        aria-hidden
        className={cn('h-4 w-4', done && 'text-green-500')}
      />
      <span className="flex-1 text-left">{label}</span>
    </button>
  );

  const send = hasSend && (
    <span ref={sendRef} className="relative flex shrink-0">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={sendOpen}
        aria-label="Copier ou partager"
        title="Copier ou partager"
        onClick={stop(() => setSendOpen((v) => !v))}
        className={cn(bare ? HEAD_BTN : PILL_BTN, sendOpen && 'text-primary')}
      >
        <Icon
          icon={copied ? 'hugeicons:checkmark-circle-02' : 'hugeicons:copy-01'}
          aria-hidden
          className={cn(bare ? 'h-5 w-5' : 'h-4 w-4', copied && 'text-green-500')}
        />
        {!bare && <span className={PILL_LABEL}>Copier</span>}
      </button>
      <PortalPopover open={sendOpen} anchorRef={sendRef} align="right" onClose={() => setSendOpen(false)} className={DOCK_MENU}>
        <div role="menu" aria-label="Copier ou partager" className="flex flex-col gap-0.5">
          {onCopyVerse && sendItem('Copier le verset', 'hugeicons:copy-01', verseCopied, onCopyVerse)}
          {onCopyLink && sendItem('Copier le lien', 'hugeicons:link-02', linkCopied, onCopyLink)}
          {onShare && sendItem('Partager', 'hugeicons:share-04', shared, onShare)}
        </div>
      </PortalPopover>
    </span>
  );

  const iconSize = bare ? 'h-[18px] w-[18px]' : 'h-4 w-4';

  // --- Comprendre ---
  const understand: { key: string; label: string; title: string; icon: ReactNode; run?: () => void; active?: boolean }[] = [
    {
      key: 'origin',
      label: originalLanguage,
      title: `Mots ${originalLanguage === 'Grec' ? 'grecs' : 'hébreux'} du verset`,
      icon: <OriginGlyph lang={originalLanguage} className={bare ? 'text-[20px]' : 'text-[16px]'} />,
      run: onStrongs,
      active: strongsOpen,
    },
    {
      key: 'compare',
      label: 'Comparer',
      title: 'Le verset dans chaque version',
      icon: <Icon icon="hugeicons:layout-2-column" aria-hidden className={bare ? 'h-5 w-5' : iconSize} />,
      run: onCompare,
    },
    {
      key: 'refs',
      label: 'Renvois',
      title: 'Les passages liés',
      icon: <Icon icon="hugeicons:link-02" aria-hidden className={bare ? 'h-5 w-5' : iconSize} />,
      run: onCrossRefs,
    },
  ];
  const understandBtns = understand
    .filter((u) => u.run)
    .map((u) => (
      <button
        key={u.key}
        type="button"
        aria-pressed={u.key === 'origin' ? u.active : undefined}
        title={u.title}
        onClick={stop(u.run!)}
        className={cn(bare ? PANEL_TILE : PILL_BTN, u.active && 'bg-primary/10 text-primary')}
      >
        {bare ? <span className="grid h-6 place-items-center">{u.icon}</span> : u.icon}
        <span className={bare ? 'truncate' : PILL_LABEL}>{u.label}</span>
      </button>
    ));

  // --- Surligner ---
  const swatches = onHighlight && (
    <span role="group" aria-label="Surligner" className={cn('flex items-center', bare ? 'gap-2' : 'gap-1 px-1')}>
      {/* Une sélection surlignée dans une couleur de l'ancienne palette garde sa pastille, pour la retirer. */}
      {(highlightColor && !HIGHLIGHT_COLORS.includes(highlightColor) ? [highlightColor, ...HIGHLIGHT_COLORS] : HIGHLIGHT_COLORS).map((c) => {
        const active = highlightColor === c;
        return (
          <button
            key={c}
            type="button"
            aria-pressed={active}
            aria-label={active ? `Retirer le surlignage ${highlightName(c)}` : `Surligner en ${highlightName(c)}`}
            title={active ? 'Retirer le surlignage' : `Surligner en ${highlightName(c)}`}
            onClick={stop(() => onHighlight(c))}
            className={cn(
              'grid shrink-0 place-items-center rounded-full transition-transform hover:scale-105',
              bare ? 'h-10 w-10 min-[360px]:h-11 min-[360px]:w-11' : 'h-6 w-6',
            )}
            style={{ backgroundColor: swatchTint(c) }}
          >
            {active && <Icon icon="hugeicons:tick-02" aria-hidden className={cn('text-[#1f1e1c]', bare ? 'h-5 w-5' : 'h-4 w-4')} />}
          </button>
        );
      })}
    </span>
  );

  // --- Garder ---
  const keepBtns = (
    <>
      {onNote && (
        <button type="button" onClick={stop(onNote)} title={hasNote ? 'Modifier la note' : 'Noter'} className={bare ? PANEL_BTN : PILL_BTN}>
          <span className="relative flex">
            <Icon icon="hugeicons:pencil-edit-01" aria-hidden className={bare ? 'h-5 w-5' : iconSize} />
            {hasNote && <span aria-hidden className="absolute -right-1 -top-0.5 h-[7px] w-[7px] rounded-full bg-primary" />}
          </span>
          <span className={bare ? undefined : PILL_LABEL}>Noter</span>
          {hasNote && <span className="sr-only">(une note existe)</span>}
        </button>
      )}
      {onStudy && (
        <button
          type="button"
          onClick={stop(onStudy)}
          title="Ranger dans une étude"
          className={cn(bare ? PANEL_BTN : PILL_BTN, studyCount > 0 && 'text-primary')}
        >
          <Icon icon={studyCount > 0 ? 'hugeicons:folder-check' : 'hugeicons:folder-add'} aria-hidden className={bare ? 'h-5 w-5' : iconSize} />
          <span className={bare ? undefined : PILL_LABEL}>Étude</span>
          {studyCount > 0 && (
            <span className="sr-only">
              (dans {studyCount} étude{studyCount > 1 ? 's' : ''})
            </span>
          )}
        </button>
      )}
    </>
  );

  // Téléphone : panneau dans le dock.
  if (bare) {
    return (
      <span className={cn('flex w-full flex-col gap-3 px-4 pb-4 pt-2', className)}>
        <span className="-mr-2 flex items-center gap-1">
          <span className="min-w-0 flex-1 truncate font-serif text-[22px] font-bold tracking-tight text-foreground">
            {reference || versesLabel}
          </span>
          {send}
          <button type="button" aria-label="Désélectionner" title="Désélectionner" onClick={stop(onClear)} className={HEAD_BTN}>
            <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
          </button>
        </span>
        {understandBtns.length > 0 && (
          <span role="group" aria-label="Comprendre" className="flex flex-col gap-2">
            <span aria-hidden className={GROUP_TITLE}>
              Comprendre
            </span>
            <span className="flex gap-2">{understandBtns}</span>
          </span>
        )}
        {swatches && (
          <span className="flex items-center justify-between gap-2">
            <span aria-hidden className={GROUP_TITLE}>
              Surligner
            </span>
            {swatches}
          </span>
        )}
        <span role="group" aria-label="Garder" className="flex items-center justify-between gap-2 border-t border-white/[10%] pt-3">
          <span aria-hidden className={GROUP_TITLE}>
            Garder
          </span>
          <span className="flex gap-2">{keepBtns}</span>
        </span>
      </span>
    );
  }

  // Ordinateur : pilule flottante, mêmes trois groupes.
  const sep = <span aria-hidden className="mx-0.5 h-7 w-px shrink-0 bg-white/[10%]" />;
  return (
    <span
      className={cn('inline-flex flex-row items-center gap-0.5 rounded-full p-1 shadow-lg', GLASS_PILL, SELECTION_SURFACE, className)}
    >
      {understandBtns.length > 0 && (
        <span role="group" aria-label="Comprendre" className="flex items-center">
          {understandBtns}
        </span>
      )}
      {swatches && (
        <>
          {understandBtns.length > 0 && sep}
          {swatches}
        </>
      )}
      {sep}
      <span role="group" aria-label="Garder" className="flex items-center">
        {keepBtns}
      </span>
      {sep}
      {send}
      <button
        type="button"
        className="ml-0.5 flex h-8 shrink-0 items-center gap-1 rounded-full bg-primary/10 pl-3 pr-2.5 font-sans text-xs font-bold text-primary transition-colors hover:bg-primary/20"
        title={`${versesLabel} sélectionné${count > 1 ? 's' : ''} — désélectionner`}
        aria-label={`${versesLabel} sélectionné${count > 1 ? 's' : ''} — désélectionner`}
        onClick={stop(onClear)}
      >
        {count}
        <Icon icon="hugeicons:cancel-01" aria-hidden className="h-3.5 w-3.5" />
      </button>
    </span>
  );
}
