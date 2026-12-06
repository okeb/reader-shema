import type {
  DatedTextRevision,
  TextRevisionBook,
  TextRevisionDiffOp,
  TextRevisionJournal,
  TextRevisionKind,
} from '@/src/domain/entities';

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

// --- Repère « verset révisé » pendant la lecture (spec 41) -----------------------

/** Un lot est « récent » pendant ce nombre de jours après sa date. */
export const RECENT_REVISION_DAYS = 30;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Dates des lots récents (au plus `days` jours avant `today`, en UTC) qui contiennent le livre
 * `osis`, de la plus récente à la plus ancienne.
 */
export function recentRevisionDates(
  journal: TextRevisionJournal | undefined,
  osis: string,
  today: Date,
  days: number = RECENT_REVISION_DAYS,
): string[] {
  if (!journal) return [];
  const midnight = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const cutoff = new Date(midnight - days * DAY_MS).toISOString().slice(0, 10);
  return journal.batches
    .filter((b) => b.date >= cutoff && b.books.some((bk) => bk.osis === osis))
    .map((b) => b.date)
    .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0));
}

/** Révisions signalées pendant la lecture : changement de mots ou verset ajouté (pas la ponctuation). */
export function isMarkedRevision(kind: TextRevisionKind): boolean {
  return kind === 'texte' || kind === 'ajout';
}

/**
 * Révisions signalées du chapitre, par numéro de verset, de la plus récente à la plus ancienne.
 * `books` = versets révisés du livre dans chaque lot récent (ordre indifférent).
 */
export function chapterRevisions(
  books: readonly TextRevisionBook[],
  chapter: number,
): Map<number, DatedTextRevision[]> {
  const byVerse = new Map<number, DatedTextRevision[]>();
  for (const book of books) {
    for (const revision of book.verses) {
      if (revision.chapter !== chapter || !isMarkedRevision(revision.kind)) continue;
      const list = byVerse.get(revision.verse) ?? [];
      list.push({ date: book.date, revision });
      byVerse.set(revision.verse, list);
    }
  }
  for (const list of byVerse.values()) {
    list.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  }
  return byVerse;
}
