'use client';

import { useEffect } from 'react';
import { cn } from '@/lib/utils';
import {
  DOCK_BAR,
  DOCK_PILL,
  DOCK_PILL_IDLE,
  GLASS_PILL,
} from '@/src/presentation/components/atoms/a-floating-button';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';

/**
 * Barre de recherche (spec 54) : prend la place du dock pendant que le lecteur cherche la réponse.
 * Échap arrête la recherche.
 */
export function FindQuestionBar({ question }: { question: FindQuestion }) {
  const { quiz, message, stop, showClue, reveal } = question;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') stop();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stop]);

  const pill = cn(DOCK_PILL, DOCK_PILL_IDLE, 'min-w-0 flex-1 px-2');
  return (
    <section
      aria-label="Question à repérer"
      className={cn(
        'fixed bottom-[calc(env(safe-area-inset-bottom,0px)+20px)] left-1/2 z-30 -translate-x-1/2',
        GLASS_PILL,
        DOCK_BAR,
      )}
    >
      <div className="animate-fade-in-up flex flex-col gap-3 px-4 pb-4 pt-4">
        <div>
          <p className="font-serif text-[18px] font-bold leading-tight tracking-tight text-foreground">{quiz.prompt}</p>
          <p aria-live="polite" className="mt-1.5 font-sans text-[14px] leading-relaxed text-muted-foreground">
            {message}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={showClue} className={pill}>
            Un indice
          </button>
          <button type="button" onClick={reveal} className={pill}>
            Montrer
          </button>
          <button type="button" onClick={stop} className={pill}>
            Arrêter
          </button>
        </div>
      </div>
    </section>
  );
}

export default FindQuestionBar;
