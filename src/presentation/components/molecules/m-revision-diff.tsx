import { cn } from '@/lib/utils';
import type { TextRevisionVerse } from '@/src/domain/entities';
import { groupDiff, isHeavyRewrite } from '@/src/domain/services/text-revision.service';

/**
 * Avant/après d'un verset révisé (spec 40).
 *
 * - Diff en ligne : retiré barré, ajouté surligné (`<del>`/`<ins>` + libellés masqués, la
 *   couleur n'est jamais le seul indice).
 * - Réécriture lourde (cf. `isHeavyRewrite`), ajout ou retrait de verset : deux blocs
 *   « Avant » / « Après », plus lisibles qu'un diff haché.
 */
export function RevisionDiff({ verse, className }: { verse: TextRevisionVerse; className?: string }) {
  const { before, after, diff } = verse;
  const split = before === null || after === null || diff.length === 0 || isHeavyRewrite(diff);

  if (split) {
    return (
      <div className={cn('space-y-2', className)}>
        {before !== null && <RevisionBlock label="Avant" text={before} muted />}
        {after !== null && <RevisionBlock label="Après" text={after} />}
      </div>
    );
  }

  return (
    <p className={cn('font-serif text-[15px] leading-relaxed text-foreground/90', className)}>
      {groupDiff(diff).map(([op, text], i) => {
        if (op === '=') return <span key={i}>{text}</span>;
        if (op === '-') {
          return (
            <del
              key={i}
              className="rounded-sm bg-destructive/10 px-0.5 text-destructive/80 decoration-destructive/60 dark:bg-red-400/15 dark:text-red-400 dark:decoration-red-400/70"
            >
              <span className="sr-only">retiré : </span>
              {text}
            </del>
          );
        }
        return (
          <ins
            key={i}
            className="rounded-sm bg-primary/15 px-0.5 text-foreground no-underline decoration-primary/70 underline-offset-2 [text-decoration-line:underline]"
          >
            <span className="sr-only">ajouté : </span>
            {text}
          </ins>
        );
      })}
    </p>
  );
}

function RevisionBlock({ label, text, muted }: { label: string; text: string; muted?: boolean }) {
  return (
    <div>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={cn(
          'font-serif text-[15px] leading-relaxed',
          muted ? 'text-foreground/60' : 'text-foreground/90',
        )}
      >
        {text}
      </p>
    </div>
  );
}

export default RevisionDiff;
