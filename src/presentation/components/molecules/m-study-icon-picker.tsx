'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { searchStudyIcons, SUGGESTED_STUDY_ICONS } from '@/src/presentation/lib/icon-search';

/** Nom lisible d'une icône pour le lecteur d'écran (« hugeicons:book-open-01 » → « book open »). */
function iconLabel(name: string) {
  return name.replace(/^hugeicons:/, '').replace(/-\d+$/, '').replace(/-/g, ' ');
}

const CELL =
  'grid h-12 w-12 place-items-center rounded-full transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary';

/**
 * Choix de l'icône d'une étude : des suggestions, et une recherche dans toute la collection
 * d'icônes de l'app (Hugeicons). « Aucune » revient à la pastille de couleur. Les icônes
 * s'affichent dans la couleur de l'étude ; l'icône choisie est cerclée d'orange.
 */
export function StudyIconPicker({
  color,
  value,
  onChange,
}: {
  color: string;
  value?: string;
  onChange: (icon: string | null) => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<string[] | null>(null);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');

  // Recherche après une courte pause de frappe ; la requête précédente est annulée.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults(null);
      setStatus('idle');
      return;
    }
    const ctrl = new AbortController();
    setStatus('loading');
    const t = window.setTimeout(() => {
      searchStudyIcons(q, ctrl.signal)
        .then((icons) => {
          setResults(icons);
          setStatus('idle');
        })
        .catch((e: unknown) => {
          if ((e as { name?: string })?.name !== 'AbortError') setStatus('error');
        });
    }, 300);
    return () => {
      ctrl.abort();
      window.clearTimeout(t);
    };
  }, [query]);

  const icons = results ?? SUGGESTED_STUDY_ICONS;

  return (
    <div className="flex flex-col gap-3">
      <label htmlFor="study-icon-search" className="sr-only">
        Chercher une icône
      </label>
      <div className="relative">
        <Icon
          icon="hugeicons:search-01"
          aria-hidden
          className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground"
        />
        <input
          id="study-icon-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Chercher une icône (en anglais : heart, book…)"
          autoComplete="off"
          className="h-12 w-full rounded-full border-0 caret-primary bg-foreground/[0.08] pl-11 pr-4 font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
        />
      </div>

      <p className="font-sans text-[13px] text-muted-foreground" aria-live="polite">
        {status === 'loading'
          ? 'Recherche…'
          : status === 'error'
            ? 'La recherche ne répond pas. Réessaie dans un instant.'
            : results
              ? results.length === 0
                ? `Aucune icône pour « ${query.trim()} ».`
                : `${results.length} icône${results.length > 1 ? 's' : ''}`
              : 'Suggestions'}
      </p>

      <div role="group" aria-label="Icônes" className="grid grid-cols-6 justify-items-center gap-1">
        {!results && (
          <button
            type="button"
            aria-label="Aucune icône (pastille de couleur)"
            aria-pressed={!value}
            onClick={() => onChange(null)}
            className={cn(CELL, !value && 'ring-2 ring-primary')}
          >
            <span aria-hidden className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
          </button>
        )}
        {icons.map((name) => (
          <button
            key={name}
            type="button"
            aria-label={iconLabel(name)}
            aria-pressed={value === name}
            onClick={() => onChange(name)}
            className={cn(CELL, value === name && 'ring-2 ring-primary')}
          >
            <Icon icon={name} aria-hidden className="h-6 w-6" style={{ color }} />
          </button>
        ))}
      </div>
    </div>
  );
}

export default StudyIconPicker;
