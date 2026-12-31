'use client';

import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { DOCK_BAR, GLASS_PILL } from '@/src/presentation/components/atoms/a-floating-button';
import { voiceTitle } from '@/src/presentation/lib/chapter-voices';
import type { ActiveVoice } from '@/src/presentation/hooks/use-chapter-voices';

interface VoiceBarProps {
  active: ActiveVoice;
  versionId: string;
  reduceMotion: boolean;
  onMove: (step: 1 | -1) => void;
  onStop: () => void;
}

/** Hauteur d'un cran du rouleau (px) ; la fenêtre en montre un entier et le bord des voisins. */
const NOTCH = 21;

/**
 * Barre « Paroles de… » (spec 53), à la place du dock. À gauche, un rouleau montre le numéro du
 * passage, les voisins dépassant en petit ; il tourne d'un cran à chaque flèche. Une flèche
 * disponible a son trait orange. Échap rend la lecture normale.
 */
export function VoiceBar({ active, versionId, reduceMotion, onMove, onStop }: VoiceBarProps) {
  const { voice, index, passage } = active;
  const count = voice.passages.length;
  const [kicker, name] = voiceTitle(passage, versionId);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onStop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onStop]);

  const arrow = (step: 1 | -1, icon: string, label: string) => {
    const can = index + step >= 0 && index + step < count;
    return (
      <button
        type="button"
        aria-label={label}
        aria-disabled={!can}
        onClick={() => can && onMove(step)}
        className={cn(
          'grid h-11 w-11 shrink-0 place-items-center rounded-full bg-foreground/[0.08] transition-colors',
          can ? 'text-primary hover:bg-foreground/[0.14]' : 'text-foreground/30',
        )}
      >
        <Icon icon={icon} aria-hidden className="h-5 w-5" />
      </button>
    );
  };

  return (
    <section
      aria-label="Paroles dans le texte"
      className={cn(
        'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] left-1/2 z-30 -translate-x-1/2',
        GLASS_PILL,
        DOCK_BAR,
      )}
    >
      <div className="animate-fade-in-up flex items-center gap-2 py-2.5 pl-3 pr-2">
        {count > 1 && (
          <span aria-hidden className="relative h-12 w-8 shrink-0 overflow-hidden">
            <span
              className={cn('absolute inset-x-0 top-0', !reduceMotion && 'transition-transform duration-[380ms] ease-out')}
              style={{ transform: `translateY(${(48 - NOTCH) / 2 - index * NOTCH}px)` }}
            >
              {voice.passages.map((p, i) => (
                <span
                  key={p.from}
                  style={{ height: NOTCH }}
                  className={cn(
                    'flex items-center justify-center font-serif text-[24px] font-bold tabular-nums leading-none',
                    !reduceMotion && 'transition-[transform,opacity] duration-[380ms] ease-out',
                    i === index ? 'text-primary' : 'scale-[0.58] opacity-40',
                  )}
                >
                  {i + 1}
                </span>
              ))}
            </span>
          </span>
        )}
        <span className="min-w-0 flex-1 px-1">
          <span className="block font-sans text-[13px] text-muted-foreground">{kicker}</span>
          <span className="line-clamp-2 font-serif text-[18px] font-bold leading-tight tracking-tight text-foreground">{name}</span>
          {count > 1 && (
            <span aria-live="polite" className="sr-only">
              Passage {index + 1} sur {count}, verset {passage.from}
            </span>
          )}
        </span>
        {count > 1 && (
          <>
            {arrow(-1, 'hugeicons:arrow-up-01', 'Passage précédent')}
            {arrow(1, 'hugeicons:arrow-down-01', 'Passage suivant')}
          </>
        )}
        <button
          type="button"
          aria-label="Quitter les paroles"
          onClick={onStop}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
        >
          <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}

export default VoiceBar;
