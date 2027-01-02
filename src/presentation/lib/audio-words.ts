/** Un mot du verset lu, situé dans son nœud de texte. */
export interface SpokenWord {
  node: Text;
  start: number;
  end: number;
  /** Poids cumulé à la fin du mot (voir `spokenWeight`). */
  until: number;
}

/**
 * Durée relative d'un mot à voix haute : sa longueur, plus la pause que demande sa ponctuation.
 * L'API ne donne pas de minutage par mot ; la position dans le verset est donc une estimation.
 */
export function spokenWeight(word: string): number {
  const pause = /[.!?:;…]["'»”’)]*$/.test(word) ? 8 : /,["'»”’)]*$/.test(word) ? 4 : 0;
  return word.length + 1 + pause;
}

/** Mots lus d'un verset, dans l'ordre ; les lignes d'origine (`data-audio-skip`) sont ignorées. */
export function collectSpokenWords(root: Element): SpokenWord[] {
  const words: SpokenWord[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let until = 0;
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (node.parentElement?.closest('[data-audio-skip]')) continue;
    for (const m of node.data.matchAll(/\S+/g)) {
      until += spokenWeight(m[0]);
      words.push({ node, start: m.index, end: m.index + m[0].length, until });
    }
  }
  return words;
}

/** Rang du mot prononcé à cette part (0 à 1) de la piste ; -1 sans mot. */
export function wordIndexAt(words: Pick<SpokenWord, 'until'>[], part: number): number {
  if (words.length === 0) return -1;
  const target = Math.min(1, Math.max(0, part)) * words[words.length - 1].until;
  const i = words.findIndex((w) => target < w.until);
  return i < 0 ? words.length - 1 : i;
}
