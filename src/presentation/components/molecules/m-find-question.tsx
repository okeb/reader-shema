'use client';

import { Icon } from '@iconify/react';
import { FindDrawing } from '@/src/presentation/components/atoms/a-find-drawing';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';

/**
 * Question à repérer (spec 54), sous le titre du chapitre : une ligne discrète qui repousse à peine
 * le texte (maquettes du 2027-01-01). La toucher lance la recherche ; une fois la réponse vue, elle
 * devient un renvoi vers le verset, et un dessin piège n'y laisse que son contour vide.
 */
export function FindQuestionCard({ question, onGoToAnswer }: { question: FindQuestion; onGoToAnswer: () => void }) {
  const { quiz, find, answered, hunting, start, hide } = question;
  if (hunting) return null;
  return (
    <div className="relative -mt-4 mb-8 rounded-[26px] bg-foreground/[6%] transition-colors hover:bg-foreground/[8%]">
      <button
        type="button"
        onClick={answered ? onGoToAnswer : start}
        className="flex w-full items-center gap-4 rounded-[26px] py-3 pl-4 pr-12 text-left"
      >
        <FindDrawing
          icon={quiz.icon}
          trap={find.trap}
          empty={answered}
          className="h-12 w-12 text-[22px] text-muted-foreground"
        />
        <span className="min-w-0 flex-1 font-sans">
          <span className="block text-[14px] leading-snug text-muted-foreground">
            {answered ? `La réponse est au verset ${find.showAt}` : 'À repérer en lisant'}
          </span>
          <span className="mt-0.5 block text-[17px] font-semibold leading-snug tracking-tight text-foreground">
            {quiz.prompt}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={hide}
        aria-label="Masquer la question"
        title="Masquer la question"
        className="absolute right-1 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
      >
        <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
      </button>
    </div>
  );
}

export default FindQuestionCard;
