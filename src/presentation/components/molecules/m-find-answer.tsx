'use client';

import { useEffect, useRef } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { DOCK_PILL } from '@/src/presentation/components/atoms/a-floating-button';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';

/** Id de l'explication, pour y revenir depuis la carte du haut. */
export const FIND_ANSWER_ID = 'reponse-a-reperer';

/** Conduit à l'explication : elle prend le focus et vient au milieu de l'écran. */
export function goToFindAnswer(reduceMotion: boolean): void {
  const el = document.getElementById(FIND_ANSWER_ID);
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
}

interface FindAnswerProps {
  question: FindQuestion;
  reduceMotion: boolean;
  /** Ouvre le panneau du verset (surligner, noter, étude). */
  onKeep: (verse: number) => void;
}

/** Explication d'une question à repérer (spec 54), sous le verset qui répond. */
export function FindAnswer({ question, reduceMotion, onKeep }: FindAnswerProps) {
  const { quiz, find, justAnswered } = question;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!justAnswered) return;
    const id = window.requestAnimationFrame(() => goToFindAnswer(reduceMotion));
    return () => window.cancelAnimationFrame(id);
  }, [justAnswered, reduceMotion]);

  return (
    <aside
      ref={ref}
      id={FIND_ANSWER_ID}
      tabIndex={-1}
      aria-label={quiz.prompt}
      className={cn(
        'my-6 break-inside-avoid rounded-3xl bg-primary/10 px-6 py-5 font-sans outline-none',
        justAnswered && !reduceMotion && 'animate-in fade-in duration-300',
      )}
    >
      <div className="flex items-start gap-4">
        <p className="min-w-0 flex-1 text-[20px] font-semibold leading-snug tracking-tight text-foreground/90">
          {find.title}
        </p>
        <span aria-hidden className="relative grid h-14 w-14 shrink-0 place-items-center">
          <Icon
            icon={quiz.icon ?? 'hugeicons:help-circle'}
            className={cn('h-14 w-14 text-primary/50', find.trap && 'opacity-20 brightness-0 dark:invert')}
          />
          {find.trap && <span className="absolute font-serif text-2xl font-bold text-primary">?</span>}
        </span>
      </div>
      <p className="mt-3 text-[14px] leading-relaxed text-foreground/80">{quiz.explanation}</p>
      <button
        type="button"
        onClick={() => onKeep(find.answerVerses.includes(find.showAt) ? find.showAt : find.answerVerses[0])}
        className={cn(DOCK_PILL, 'mt-4 bg-primary/10 font-semibold text-primary hover:bg-primary/20')}
      >
        Garder ce verset
      </button>
    </aside>
  );
}

export default FindAnswer;
