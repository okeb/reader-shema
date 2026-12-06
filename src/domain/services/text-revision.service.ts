import type { TextRevisionDiffOp } from '@/src/domain/entities';

/**
 * Règles d'affichage des révisions du texte (spec 40) — pur, sans dépendance UI.
 */

/** Au-delà de cette part de caractères changés, le diff en ligne devient illisible. */
export const HEAVY_REWRITE_RATIO = 0.6;
/** Au-delà de ce nombre de passages modifiés, le diff en ligne devient haché. */
export const HEAVY_REWRITE_HUNKS = 4;

/** Part des caractères retirés + ajoutés sur l'ensemble des caractères (0 → 1). */
export function changedRatio(diff: readonly TextRevisionDiffOp[]): number {
  let changed = 0;
  let total = 0;
  for (const [op, text] of diff) {
    const len = text.trim().length;
    total += op === '=' ? 2 * len : len;
    if (op !== '=') changed += len;
  }
  return total === 0 ? 0 : changed / total;
}

/** Nombre de passages modifiés (suites contiguës de retraits/ajouts). */
export function changedHunks(diff: readonly TextRevisionDiffOp[]): number {
  let hunks = 0;
  let inHunk = false;
  for (const [op, text] of diff) {
    if (op === '=') {
      // Un simple espace entre deux changements ne sépare pas deux passages.
      if (text.trim()) inHunk = false;
    } else if (!inHunk) {
      hunks += 1;
      inHunk = true;
    }
  }
  return hunks;
}

/**
 * Réécriture lourde : afficher Avant / Après en deux blocs plutôt qu'un diff en ligne
 * (trop de texte changé, ou changements trop dispersés).
 */
export function isHeavyRewrite(diff: readonly TextRevisionDiffOp[]): boolean {
  return changedRatio(diff) > HEAVY_REWRITE_RATIO || changedHunks(diff) > HEAVY_REWRITE_HUNKS;
}

/**
 * Regroupe les changements contigus pour l'affichage en ligne : des remplacements séparés
 * par de simples espaces (« ~~commencement~~ premier ~~Elohîm~~ temps ») deviennent un seul
 * retrait suivi d'un seul ajout (« ~~commencement Elohîm~~ premier temps »).
 * Les textes avant/après reconstitués restent identiques.
 */
export function groupDiff(diff: readonly TextRevisionDiffOp[]): TextRevisionDiffOp[] {
  const out: TextRevisionDiffOp[] = [];
  let del = '';
  let ins = '';
  let inHunk = false;
  const flush = () => {
    if (del) out.push(['-', del]);
    if (ins) out.push(['+', ins]);
    del = '';
    ins = '';
    inHunk = false;
  };
  for (let i = 0; i < diff.length; i++) {
    const [op, text] = diff[i];
    if (op === '=') {
      const bridges = inHunk && !text.trim() && i + 1 < diff.length && diff[i + 1][0] !== '=';
      if (bridges) {
        // L'espace appartient aux deux côtés du passage remplacé.
        if (del) del += text;
        if (ins) ins += text;
        continue;
      }
      flush();
      out.push(['=', text]);
    } else {
      inHunk = true;
      if (op === '-') del += text;
      else ins += text;
    }
  }
  flush();
  return out;
}
