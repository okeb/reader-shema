'use client';

import { useCallback, useEffect, useState } from 'react';
import { getFindData, type Quiz } from '@/src/shared/constants/quiz';
import type { FindData } from '@/src/shared/constants/quiz-find';
import { useQuizSeen } from '@/src/presentation/stores/quiz-seen.store';
import { useQuizHidden } from '@/src/presentation/stores/quiz-hidden.store';

export interface FindQuestion {
  quiz: Quiz;
  find: FindData;
  /** Recherche en cours : toucher un verset répond au lieu de le sélectionner. */
  hunting: boolean;
  /** Réponse déjà vue, trouvée ou montrée : l'explication reste sous le verset. */
  answered: boolean;
  /** Vrai juste après la réponse, pour y conduire le lecteur (défilement, focus). */
  justAnswered: boolean;
  /** Consigne, piste ou indice affiché dans la barre. */
  message: string;
  start: () => void;
  stop: () => void;
  tryVerse: (n: number) => void;
  showClue: () => void;
  reveal: () => void;
  hide: () => void;
}

const INSTRUCTION = 'Lis, puis touche le verset qui répond.';

/**
 * Question à repérer du chapitre (spec 54). Ni score ni verdict : un verset qui ne répond pas donne
 * une piste, un verset qui répond ouvre l'explication dessous. Renvoie `null` si le chapitre n'a pas
 * de question de cette forme, ou si le lecteur l'a masquée.
 */
export function useFindQuestion(quiz: Quiz | undefined): FindQuestion | null {
  const find = quiz ? getFindData(quiz.id) : null;
  const id = quiz?.id ?? '';
  const answered = useQuizSeen((s) => Boolean(s.seen[id]));
  const hidden = useQuizHidden((s) => Boolean(s.hidden[id]));

  const [hunting, setHunting] = useState(false);
  const [justAnswered, setJustAnswered] = useState(false);
  const [message, setMessage] = useState(INSTRUCTION);

  // Changer de chapitre arrête la recherche.
  useEffect(() => {
    setHunting(false);
    setJustAnswered(false);
  }, [id]);

  const start = useCallback(() => {
    setMessage(INSTRUCTION);
    setHunting(true);
  }, []);
  const stop = useCallback(() => setHunting(false), []);
  const reveal = useCallback(() => {
    setHunting(false);
    setJustAnswered(true);
    useQuizSeen.getState().markSeen(id);
  }, [id]);
  const tryVerse = useCallback(
    (n: number) => {
      if (!find) return;
      if (find.answerVerses.includes(n)) return reveal();
      const last = Math.max(...find.answerVerses);
      setMessage(
        find.near?.[n] ?? (n > last ? 'Tu es passé devant. Remonte un peu.' : 'Pas ici. Continue à lire.'),
      );
    },
    [find, reveal],
  );
  const showClue = useCallback(() => {
    if (find) setMessage(find.clue);
  }, [find]);
  const hide = useCallback(() => {
    setHunting(false);
    useQuizHidden.getState().hide(id);
  }, [id]);

  if (!quiz || !find || hidden) return null;
  return { quiz, find, hunting, answered, justAnswered, message, start, stop, tryVerse, showClue, reveal, hide };
}
