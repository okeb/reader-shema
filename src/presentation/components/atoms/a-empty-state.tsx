'use client';

import type { ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';

/**
 * Bloc vide : une icône dans un rond doux, un titre court, puis une phrase qui dit le geste à
 * faire (avec les mots exacts des boutons). Sans bordure, comme le reste de l'app.
 */
export function EmptyState({
  icon,
  title,
  children,
  className,
}: {
  /** Nom Hugeicons (ex. « hugeicons:notebook-pen »). */
  icon: string;
  title: string;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col items-center px-6 py-8 text-center', className)}>
      <span aria-hidden className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-primary/10 text-primary">
        <Icon icon={icon} className="h-7 w-7" />
      </span>
      <p className="font-sans text-[15px] font-semibold text-foreground">{title}</p>
      {children && (
        <p className="mt-1 max-w-[30ch] font-sans text-[14px] leading-relaxed text-muted-foreground">{children}</p>
      )}
    </div>
  );
}

export default EmptyState;
