'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { FindDrawing } from '@/src/presentation/components/atoms/a-find-drawing';
import type { FindQuestion } from '@/src/presentation/hooks/use-find-question';
import { DEFAULT_PEEK } from '@/src/shared/constants/quiz-find';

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

  // Un paragraphe par idée (les explications séparent leurs idées par une ligne vide).
  const paragraphs = quiz.explanation.split(/\n\s*\n/);
  return (
    <aside
      ref={ref}
      id={FIND_ANSWER_ID}
      tabIndex={-1}
      aria-label={quiz.prompt}
      className={cn(
        // Carte pleine de la couleur principale, texte sombre (maquettes du 2027-01-01).
        'my-6 break-inside-avoid overflow-hidden rounded-[26px] bg-primary px-6 pb-6 pt-7 font-sans text-black/85 outline-none',
        justAnswered && !reduceMotion && 'animate-in fade-in duration-300',
      )}
    >
      <div className="flex justify-center">
        <FindDrawing
          icon={quiz.icon}
          trap={find.trap}
          empty
          fall={justAnswered && !reduceMotion}
          className="h-20 w-20 text-[36px]"
        />
      </div>
      <p className="mt-4 font-serif text-[24px] font-bold leading-tight tracking-tight">{find.title}</p>
      {paragraphs.map((text) => (
        <p key={text} className="mt-2.5 text-[15px] leading-relaxed">
          {text}
        </p>
      ))}
      <button
        type="button"
        onClick={() => onKeep(find.answerVerses.includes(find.showAt) ? find.showAt : find.answerVerses[0])}
        className="mt-5 h-12 w-full rounded-full bg-black/85 text-[15px] font-semibold text-white transition-colors hover:bg-black"
      >
        Garder ce verset
      </button>
    </aside>
  );
}

export default FindAnswer;

/**
 * Pastille de qui lit sans jouer (spec 54), au bout du verset où s'ouvre l'explication :
 * « Et la pomme ? ». Un toucher montre la réponse, comme « Montrer ».
 */
export function FindPeek({ question, className }: { question: FindQuestion; className?: string }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        question.reveal();
      }}
      className={cn(
        // Cible tactile élargie à 44 px par le pseudo-élément, sans pousser les lignes.
        'relative inline-flex h-7 items-center rounded-full bg-primary/10 px-3 align-middle font-sans text-[13px] font-semibold leading-none text-primary transition-colors after:absolute after:-inset-2 after:content-[""] hover:bg-primary/20',
        className,
      )}
    >
      {question.find.peek ?? DEFAULT_PEEK}
    </button>
  );
}
