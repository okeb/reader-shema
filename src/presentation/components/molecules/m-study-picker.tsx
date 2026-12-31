'use client';

import { EmptyState } from '@/src/presentation/components/atoms/a-empty-state';
import { useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { StudyMark } from '@/src/presentation/components/atoms/a-study-mark';
import type { Study } from '@/src/domain/entities/study.entity';
import { DOCK_PILL, DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from './m-bottom-sheet';

interface StudyPickerProps {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  /** Référence de la sélection, rappelée sous le titre. */
  reference: string;
  studies: Study[];
  /** Ids des versets sélectionnés. */
  verseIds: string[];
  /** Range la sélection dans l'étude, ou l'en retire si elle y est déjà toute. */
  onToggle: (studyId: string) => void;
  /** Crée une étude et y range la sélection. */
  onCreate: (name: string) => void;
}

/**
 * « Étude » (spec 47) : la liste des études à cocher, et un champ pour en créer une. Un verset peut
 * appartenir à plusieurs études. Une étude qui ne contient qu'une partie de la sélection est
 * marquée « en partie » ; la cocher y ajoute le reste.
 */
export function StudyPicker({ open, onClose, onExited, reference, studies, verseIds, onToggle, onCreate }: StudyPickerProps) {
  const [name, setName] = useState('');
  const create = () => {
    if (!name.trim()) return;
    onCreate(name.trim());
    setName('');
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title="Ranger dans une étude"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      <p className="mb-4 font-sans text-[13px] text-muted-foreground">{reference}</p>
      {studies.length === 0 ? (
        <EmptyState icon="hugeicons:book-open-01" title="Aucune étude pour l'instant" className="mb-2 py-4">
          Donne un nom à la première, puis touche « Créer ».
        </EmptyState>
      ) : (
        <ul className="mb-4 flex flex-col gap-1.5">
          {studies.map((s) => {
            const inside = verseIds.filter((id) => s.verses.some((v) => v.id === id)).length;
            const state = inside === 0 ? 'none' : inside === verseIds.length ? 'all' : 'some';
            return (
              <li key={s.id}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={state === 'all' ? true : state === 'some' ? 'mixed' : false}
                  onClick={() => onToggle(s.id)}
                  className={cn(
                    'flex min-h-12 w-full items-center gap-3 rounded-[14px] px-3.5 py-2 text-left transition-colors',
                    state === 'all' ? 'bg-primary/10' : 'bg-foreground/[0.06] hover:bg-primary/10',
                  )}
                >
                  <StudyMark color={s.color} icon={s.icon} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className={cn('block truncate font-sans text-[14px] font-medium', state === 'all' && 'text-primary')}>
                      {s.name}
                    </span>
                    <span className="block font-sans text-[12px] text-muted-foreground">
                      {s.verses.length} verset{s.verses.length > 1 ? 's' : ''}
                      {state === 'some' && ' · en partie'}
                    </span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'grid h-6 w-6 shrink-0 place-items-center rounded-full',
                      state === 'none' ? 'border-2 border-foreground/25' : 'bg-primary text-primary-foreground',
                    )}
                  >
                    {state === 'all' && <Icon icon="hugeicons:tick-02" className="h-4 w-4" />}
                    {state === 'some' && <Icon icon="hugeicons:minus-sign" className="h-4 w-4" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          create();
        }}
      >
        <label htmlFor="new-study" className="sr-only">
          Nom de la nouvelle étude
        </label>
        <input
          id="new-study"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nouvelle étude…"
          maxLength={60}
          className="h-11 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button
          type="submit"
          disabled={!name.trim()}
          className={cn(DOCK_PILL, 'bg-primary/10 font-semibold text-primary hover:bg-primary/20 disabled:opacity-40')}
        >
          Créer
        </button>
      </form>
    </BottomSheet>
  );
}
