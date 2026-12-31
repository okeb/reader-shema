'use client';

import { Icon } from '@iconify/react';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';

/**
 * Question à repérer (spec 54), sous le titre du chapitre : la toucher lance la recherche. Une fois
 * la réponse vue, elle devient un renvoi vers le verset. Même carte et mêmes tailles que la carte
 * du quiz (`QuizPrompt` replié).
 */
export function FindQuestionCard({ question, onGoToAnswer }: { question: FindQuestion; onGoToAnswer: () => void }) {
  const { quiz, find, answered, hunting, start, hide } = question;
  if (hunting) return null;
  return (
    <div className="relative -mt-6 mb-12 rounded-3xl bg-foreground/[7%] transition-colors hover:bg-foreground/[5%]">
      <button
        type="button"
        onClick={answered ? onGoToAnswer : start}
        className="flex w-full items-center gap-4 rounded-3xl px-8 py-4 text-left"
      >
        <span className="min-w-0 flex-1">
          <span className="mb-2 block text-[14px] font-light leading-snug text-foreground">
            {answered ? `La réponse est au verset ${find.showAt}` : 'À repérer en lisant'}
          </span>
          <span className="block text-lg font-semibold leading-snug tracking-tight text-foreground/90 md:text-2xl">
            {quiz.prompt}
          </span>
        </span>
        <Icon
          icon={quiz.icon ?? 'hugeicons:help-circle'}
          aria-hidden
          className="h-20 w-20 shrink-0 -translate-x-4 text-primary/50"
        />
      </button>
      <button
        type="button"
        onClick={hide}
        aria-label="Masquer la question"
        title="Masquer la question"
        className="absolute right-0 top-0 grid h-11 w-11 place-items-center rounded-full text-muted-foreground/60 transition-colors hover:text-foreground"
      >
        <Icon icon="ph:x" aria-hidden className="h-4 w-4" />
      </button>
    </div>
  );
}

export default FindQuestionCard;
