'use client';

import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

/**
 * Repère d'une étude dans les listes : son icône dans sa couleur, ou à défaut une pastille de
 * couleur. Décoratif : le nom de l'étude est toujours écrit à côté.
 */
export function StudyMark({
  color,
  icon,
  size = 'sm',
  className,
}: {
  color: string;
  icon?: string;
  /** `sm` : listes (pastille 10 px, icône 16 px) ; `md` : sélecteur d'étude (12 px, 18 px). */
  size?: 'sm' | 'md';
  className?: string;
}) {
  if (icon) {
    return (
      <Icon
        icon={icon}
        aria-hidden
        className={cn('shrink-0', size === 'md' ? 'h-[18px] w-[18px]' : 'h-4 w-4', className)}
        style={{ color }}
      />
    );
  }
  return (
    <span
      aria-hidden
      className={cn('shrink-0 rounded-full', size === 'md' ? 'h-3 w-3' : 'h-2.5 w-2.5', className)}
      style={{ backgroundColor: color }}
    />
  );
}

export default StudyMark;
