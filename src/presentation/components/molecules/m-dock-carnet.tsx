'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import {
  DOCK_ACTION_BTN,
  DOCK_ACTION_ICON,
  DOCK_ACTION_LABEL,
} from '@/src/presentation/components/atoms/a-floating-button';

interface DockCarnetProps {
  /** Le carnet (ou l'historique, qu'il ouvre) est ouvert. */
  active: boolean;
  onOpen: () => void;
}

/**
 * « Carnet » du dock du téléphone (spec 48) : ouvre le carnet, un seul lieu pour les études, les
 * surlignages et les notes. L'historique s'y trouve aussi, en bas.
 */
export function DockCarnet({ active, onOpen }: DockCarnetProps) {
  return (
    <span className="relative flex flex-none">
      <button
        type="button"
        onClick={onOpen}
        aria-haspopup="dialog"
        className={cn(DOCK_ACTION_BTN, 'w-14 flex-none rounded-full hover:bg-primary/10', active && 'text-primary')}
      >
        <Icon icon="hugeicons:notebook-02" aria-hidden className={DOCK_ACTION_ICON} />
        <span className={DOCK_ACTION_LABEL}>Carnet</span>
      </button>
    </span>
  );
}
