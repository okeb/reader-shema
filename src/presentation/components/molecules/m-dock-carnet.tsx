'use client';

import { useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_ACTION_BTN,
  DOCK_ACTION_ICON,
  DOCK_ACTION_LABEL,
  DOCK_MENU,
  DOCK_MENU_ITEM,
} from '@/src/presentation/components/atoms/a-floating-button';
import { PortalPopover } from '@/src/presentation/components/atoms/a-portal-popover';

interface DockCarnetProps {
  bookmarkPanelOpen: boolean;
  toggleBookmarkPanel: () => void;
  notesPanelOpen: boolean;
  toggleNotesPanel: () => void;
  historyPanelOpen: boolean;
  toggleHistoryPanel: () => void;
  onOpenFavorites: () => void;
}

/**
 * « Carnet » du dock du téléphone (spec 44) : même bouton et même menu que « Plus » dans la barre de
 * sélection de verset. En attendant le vrai carnet (spec 48, lot 2), il réunit Signets, Mes notes,
 * Favoris et Historique, qui a quitté le dock.
 */
export function DockCarnet({
  bookmarkPanelOpen,
  toggleBookmarkPanel,
  notesPanelOpen,
  toggleNotesPanel,
  historyPanelOpen,
  toggleHistoryPanel,
  onOpenFavorites,
}: DockCarnetProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const anyPanelOpen = bookmarkPanelOpen || notesPanelOpen || historyPanelOpen;

  const items = [
    { key: 'bookmarks', label: 'Signets', icon: 'hugeicons:all-bookmark', active: bookmarkPanelOpen, run: toggleBookmarkPanel },
    { key: 'notes', label: 'Mes notes', icon: 'hugeicons:notebook-pen', active: notesPanelOpen, run: toggleNotesPanel },
    { key: 'favorites', label: 'Favoris', icon: 'hugeicons:heart-check', active: false, run: onOpenFavorites },
    { key: 'history', label: 'Historique', icon: 'hugeicons:clock-01', active: historyPanelOpen, run: toggleHistoryPanel },
  ];

  return (
    <span ref={anchorRef} className="relative flex flex-none">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          DOCK_ACTION_BTN,
          'w-14 flex-none rounded-full hover:bg-primary/10',
          (open || anyPanelOpen) && 'text-primary',
        )}
      >
        <Icon icon="hugeicons:notebook-02" aria-hidden className={DOCK_ACTION_ICON} />
        <span className={DOCK_ACTION_LABEL}>Carnet</span>
      </button>
      <PortalPopover open={open} anchorRef={anchorRef} align="left" onClose={() => setOpen(false)} className={DOCK_MENU}>
        <div role="menu" aria-label="Carnet" className="flex flex-col gap-0.5">
          {items.map((it) => (
            <button
              key={it.key}
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                it.run();
              }}
              className={cn(DOCK_MENU_ITEM, it.active && 'text-primary')}
            >
              <Icon icon={it.icon} aria-hidden className="h-4 w-4" />
              <span className="flex-1 text-left">{it.label}</span>
              {it.active && <span className="text-[10px] font-medium uppercase tracking-wide">ouvert</span>}
            </button>
          ))}
        </div>
      </PortalPopover>
    </span>
  );
}

export default DockCarnet;
