'use client';

import { useMemo, useState } from 'react';
import { useQueries } from '@tanstack/react-query';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { StrongFetchItem, StrongToken } from '@/src/domain/entities';
import type { GetVersesTextResult, GetStrongsForVersesResult } from '@/src/domain/use-cases/bible';
import { compareTexts } from '@/src/domain/services/verse-compare.service';
import { createGetVersesTextQuery, createGetStrongsForVersesQuery } from '@/src/application/factories/bible';
import { SELECTABLE_VERSIONS } from '@/src/shared/constants/bible-versions';
import { runQuery } from '@/src/presentation/hooks/use-cqrs';
import { useStrongsForVerses } from '@/src/presentation/hooks/use-strongs-for-verses';
import { Skeleton } from '@/src/presentation/components/atoms/a-skeleton';
import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import { DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from './m-bottom-sheet';

/** Un mot source apparié : (code Strong, rang parmi les mêmes dans le texte original). */
interface Pairing {
  strong: string;
  rank: number;
}

/** Forme d'un mot sans majuscule, accent ni ponctuation : sert à joindre un mot rendu au mot
 * traduit tokenisé (les deux tokenisations suivent le texte, les formes coïncident). */
const norm = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z']/g, '');

/** Rang de ce mot source parmi ceux qui portent le même code Strong, à sa gauche —
 * même convention que `findOriginalIndex` du panneau Strong (m-strong-verse.tsx, spec 35). */
function sourceRankOf(tokens: StrongToken[], index: number): number {
  const strong = tokens[index]?.strong;
  if (!strong) return -1;
  let seen = 0;
  for (let i = 0; i < index; i++) if (tokens[i].strong === strong) seen++;
  return seen;
}

/** Table « forme-n → (Strong, rang) » pour appairer les mots rendus aux mots tokenisés. */
function pairIndex(tokens: StrongToken[]): Map<string, Pairing> {
  const map = new Map<string, Pairing>();
  const seen = new Map<string, number>();
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    const w = norm(t.text);
    if (!w || !t.strong) continue;
    const n = seen.get(w) ?? 0;
    seen.set(w, n + 1);
    if (!map.has(`${w}:${n}`)) map.set(`${w}:${n}`, { strong: t.strong, rank: sourceRankOf(tokens, i) });
  }
  return map;
}

/** Le mot n d'une forme, dans la liste des mots source : son rang côté source.
 *  (Appariement direct : la convention du panneau Strong — le kᵉ occurrence du même code
 *  Strong de chaque côté — sans détour par les formes de l'autre ligne.) */
interface VerseCompareProps {
  open: boolean;
  onClose: () => void;
  onExited?: () => void;
  /** Référence de la sélection, ex. « Marc 2:5 ». */
  reference: string;
  /** Versets à comparer (id = `bookId:chapitre:verset`). */
  items: StrongFetchItem[];
  /** Version lue : affichée en premier. */
  primaryId: string;
}

/**
 * « Comparer » (spec 47) : le texte original en tête (toggle persisté, spec 35), puis le verset
 * dans chaque version, une ligne par version avec sa pastille. Les mots qui diffèrent de la version
 * lue sont surlignés dans les autres (`<mark>`) et soulignés dans la version lue. Toucher un mot —
 * source ou traduit, dans n'importe quelle ligne — l'apparie symétriquement dans toutes les
 * lignes : partout, le kᵉ occurrence du même code Strong s'allume, et la définition s'ouvre sous
 * le verset (re-tap ou × la referme). La comparaison ignore majuscules, accents et ponctuation.
 */
export function VerseCompare({ open, onClose, onExited, reference, items, primaryId }: VerseCompareProps) {
  const versions = useMemo(
    () => [...SELECTABLE_VERSIONS].sort((a, b) => Number(b.id === primaryId) - Number(a.id === primaryId)),
    [primaryId],
  );
  const key = items.map((i) => i.id).join('|');
  const results = useQueries({
    queries: versions.map((v) => ({
      queryKey: ['bible', 'verses-text', v.id, key],
      queryFn: () => runQuery<GetVersesTextResult>(createGetVersesTextQuery(v.id, items)),
      enabled: open && items.length > 0,
      staleTime: 1000 * 60 * 60,
    })),
  });
  // Les tokens traduits de chaque version, et le texte source : pour la ligne originale (spec 35)
  // et l'appariement au tap. Rien n'est requis tant que le toggle est caché.
  const showOriginal = useReaderPreferences((s) => s.strongOriginalText);
  const setStrongOriginalText = useReaderPreferences((s) => s.setStrongOriginalText);
  const original = useStrongsForVerses('orig', showOriginal ? items : []);
  const strongs = useQueries({
    queries: versions.map((v) => ({
      queryKey: ['bible', 'strongs', 'compare', v.id, key],
      queryFn: () => runQuery<GetStrongsForVersesResult>(createGetStrongsForVersesQuery(v.id, items)),
      enabled: open && showOriginal && items.length > 0,
      staleTime: 1000 * 60 * 60,
    })),
  });
  const loading = results.some((r) => r.isLoading);
  const [selected, setSelected] = useState<(Pairing & { itemId: string }) | null>(null);

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={reference}
      kicker="Comparer"
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      <div className="flex flex-col gap-4">
        {items.map((item) => {
          const texts = versions.map((_, i) => results[i]?.data?.[item.id] ?? '');
          // Chaque version est comparée à la version lue (en tête de liste), pas aux autres entre elles.
          const tokens = texts.map((t, i) => (i === 0 ? compareTexts([t])[0] : compareTexts([texts[0], t])[1]));
          // Les mots qui changent quelque part : ils sont soulignés dans la version lue.
          const concerne = (k: number) => tokens.slice(1).some((o) => o?.[k]?.differs === true);
          // Appariement par version : mot rendu → (Strong, rang source).
          const origTokens = showOriginal && !original.isError ? original.data?.[item.id] : undefined;
          const hasOriginal = origTokens !== undefined && origTokens.length > 0;
          const pairs = versions.map((v, vi) => {
            const list = strongs[vi]?.data?.[item.id];
            return { tokens: list, map: pairIndex(list ?? []) };
          });
          const lang = origTokens?.find((t) => t.lang)?.lang === 'hebrew' ? 'hebrew' : 'greek';
          // La définition : le premier token chargé portant ce code Strong et sa définition.
          const defToken =
            selected == null || selected.itemId !== item.id
              ? undefined
              : pairs
                  .map((p) => p.tokens?.find((tk) => tk.strong === selected.strong))
                  .filter((t): t is StrongToken => t != null)
                  .find((t) => t.definition) ?? pairs.flatMap((p) => p.tokens ?? []).find((tk) => tk.strong === selected.strong);
          const isSel = (p: Pairing | null) => p != null && selected != null && p.strong === selected.strong && p.rank === selected.rank;
          // Appariement symétrique dans toutes les lignes : le kᵉ occurrence du même code Strong
          // s'allume de chaque côté (source et traductions), sans autre détour.
          const pairsKey = (map: Map<string, Pairing>, w: string, n: number): Pairing | null =>
            map.get(`${w}:${n}`) ?? null;

          return (
            <section key={item.id}>
              {items.length > 1 && (
                <h3 className="font-sans text-[13px] font-semibold text-muted-foreground">Verset {item.verse}</h3>
              )}
              {/* Texte original (spec 35) : la source au-dessus des traductions, mots appariés au tap. */}
              {showOriginal && (
                <div
                  dir={lang === 'hebrew' ? 'rtl' : 'ltr'}
                  className={cn(
                    'mb-3 flex flex-wrap items-baseline gap-x-1 gap-y-1 rounded-2xl bg-foreground/[2%] p-2.5 font-serif text-[15px] leading-relaxed',
                    lang === 'hebrew' ? 'text-right' : '',
                  )}
                  aria-label="Texte original"
                >
                  <span
                    title="Texte original"
                    className={cn(
                      'mx-1.5 h-6 w-11 shrink-0 rounded-full text-center font-sans text-[11px] font-semibold leading-6',
                      lang === 'hebrew' ? 'bg-amber-500/20 text-amber-700 dark:text-amber-300' : 'bg-purple-500/15 text-purple-600 dark:text-purple-300',
                    )}
                  >
                    {lang === 'hebrew' ? 'Heb' : 'Gre'}
                  </span>
                  {!origTokens && (
                    <div className="flex w-full flex-wrap gap-1.5">
                      {[64, 48, 72, 56, 40, 64, 32, 56, 48, 64, 40, 56].map((w, i) => (
                        <Skeleton key={i} className="h-5 rounded-[4px]" style={{ width: `${w}px` }} />
                      ))}
                    </div>
                  )}
                  {origTokens && !hasOriginal && (
                    <span className="font-sans text-[13px] text-muted-foreground">Texte original indisponible pour ce verset.</span>
                  )}
                  {(origTokens ?? []).map((t, oi) => {
                    const word = (t.text ?? '').trim();
                    if (!word) return null;
                    const rank = sourceRankOf(origTokens ?? [], oi);
                    const active = !!t.strong && isSel({ strong: t.strong, rank });
                    return (
                      <button
                        key={`${oi}-${t.strong ?? ''}`}
                        type="button"
                        disabled={!t.strong}
                        onClick={() =>
                          t.strong
                            ? setSelected(
                                isSel({ strong: t.strong, rank }) ? null : { strong: t.strong, rank, itemId: item.id },
                              )
                            : undefined
                        }
                        className={cn(
                          'font-serif text-[16px] leading-snug',
                          lang === 'hebrew' ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-purple-500/15 text-purple-700 dark:text-purple-300',
                          'rounded px-1 transition-colors',
                          t.strong ? 'hover:bg-foreground/[0.10]' : 'opacity-60',
                          active && 'rounded-[3px] bg-primary px-0.5 font-semibold text-background shadow-sm',
                        )}
                      >
                        {word}
                      </button>
                    );
                  })}
                </div>
              )}
              {selected != null && selected.itemId === item.id && defToken && (
                <div className="mb-3 rounded-[14px] bg-foreground/[4%] p-3.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {defToken.translit && (
                      <span className="font-sans text-[18px] font-semibold leading-tight text-foreground">
                        {defToken.translit.charAt(0).toUpperCase() + defToken.translit.slice(1)}
                      </span>
                    )}
                    {defToken.lemma && (
                      <span className="font-serif text-[17px] text-foreground/80">{defToken.lemma}</span>
                    )}
                    <span className="rounded bg-primary/15 px-1.5 font-sans text-[10px] font-bold text-primary">
                      {defToken.strong?.replace(/^[HG]/, '') ?? ''}
                    </span>
                    {defToken.lang && (
                      <span className="font-sans text-[12px] italic text-muted-foreground">
                        ({defToken.lang === 'hebrew' ? 'hébreu' : 'grec'})
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label="Fermer la définition"
                      onClick={() => setSelected(null)}
                      className="ml-auto grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/[0.08] hover:text-foreground"
                    >
                      <Icon icon="hugeicons:cancel-01" className="h-4 w-4" aria-hidden />
                    </button>
                  </div>
                  {defToken.morph_fr && !/^[HG]?\d+$/.test(defToken.morph_fr) && !defToken.morph_fr.startsWith('V-') && (
                    <span className="mt-1.5 inline-block rounded bg-purple-500/10 px-1.5 font-sans text-[10px] font-medium text-purple-600 dark:text-purple-300">
                      {defToken.morph_fr}
                    </span>
                  )}
                  {defToken.phonetique && (
                    <p className="mt-1 font-mono text-[12px] text-muted-foreground">{defToken.phonetique}</p>
                  )}
                  {defToken.definition && (
                    <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-foreground/85">
                      {defToken.definition}
                    </p>
                  )}
                </div>
              )}
              <ul className="divide-y divide-white/[8%]">
                {versions.map((v, i) => {
                  const { tokens: lineTokens, map } = pairs[i];
                  // Compteur d'occurrences par forme le long de la ligne rendue.
                  const seen = new Map<string, number>();
                  return (
                    <li key={v.id} className="flex gap-3 py-3">
                      <span
                        title={v.label}
                        className={cn(
                          'mt-0.5 h-6 w-14 shrink-0 rounded-full text-center font-sans text-[12px] font-semibold leading-6',
                          v.id === primaryId ? 'bg-primary/15 text-primary' : 'bg-foreground/[0.08] text-muted-foreground',
                        )}
                      >
                        {v.shortLabel}
                      </span>
                      {texts[i] ? (
                        <p className="min-w-0 font-reader text-[15px] leading-[1.6] text-foreground">
                          {tokens[i].map((t, k) => {
                            const w = norm(t.text);
                            const n = w ? (seen.get(w) ?? 0) : -1;
                            if (w) seen.set(w, n + 1);
                            // Mots appariables : Strong connu dans cette version + mot source chargé.
                            const pairing = w && lineTokens && origTokens && hasOriginal ? pairsKey(map, w, n) : null;
                            const active = pairing != null && isSel(pairing);
                            const base = t.differs && v.id !== primaryId;
                            if (v.id === primaryId && concerne(k)) {
                              return (
                                <span
                                  key={k}
                                  onClick={pairing ? () => setSelected(isSel(pairing) ? null : { ...pairing, itemId: item.id }) : undefined}
                                  role={pairing ? 'button' : undefined}
                                  title={pairing ? `Texte original  — définition` : undefined}
                                  className={cn(
                                    'underline decoration-primary/60 underline-offset-[3px]',
                                    pairing && 'cursor-pointer',
                                    active && 'rounded-[3px] bg-primary px-0.5 font-semibold text-background shadow-sm no-underline',
                                  )}
                                >
                                  {t.text}
                                </span>
                              );
                            }
                            if (base) {
                              return (
                                <mark
                                  key={k}
                                  onClick={pairing ? () => setSelected(isSel(pairing) ? null : { ...pairing, itemId: item.id }) : undefined}
                                  title={pairing ? 'Texte original  — définition' : undefined}
                                  className={cn(
                                    'rounded-[3px] bg-primary/25 px-0.5 text-foreground [box-decoration-break:clone]',
                                    pairing && 'cursor-pointer hover:bg-primary/40',
                                    active && 'rounded-[3px] bg-primary px-0.5 text-background shadow-sm font-semibold',
                                  )}
                                >
                                  {t.text}
                                </mark>
                              );
                            }
                            return pairing ? (
                              <span
                                key={k}
                                onClick={() => setSelected(isSel(pairing) ? null : { ...pairing, itemId: item.id })}
                                title="Texte original  — définition"
                                className={cn(
                                  'cursor-pointer rounded-[3px] transition-colors hover:bg-foreground/[0.08]',
                                  active && 'rounded-[3px] bg-primary px-0.5 text-background shadow-sm font-semibold',
                                )}
                              >
                                {t.text}
                              </span>
                            ) : (
                              <span key={k}>{t.text}</span>
                            );
                          })}
                        </p>
                      ) : loading ? (
                        <p className="min-w-0 flex-1 space-y-2" aria-hidden>
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-4 w-4/5" />
                          <Skeleton className="h-4 w-3/5" />
                        </p>
                      ) : (
                        <p className="font-sans text-[13px] text-muted-foreground">
                          Ce verset manque dans cette version.
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => {
            setSelected(null);
            setStrongOriginalText(!showOriginal);
          }}
          aria-pressed={showOriginal}
          className={cn(
            'flex h-9 items-center gap-1.5 rounded-full px-3 font-sans text-[13px] font-medium transition-colors',
            showOriginal ? 'bg-primary/10 text-primary' : 'bg-foreground/[0.06] text-muted-foreground hover:text-foreground',
          )}
        >
          Texte original ({showOriginal ? 'affiché' : 'masqué'})
        </button>
      </div>
    </BottomSheet>
  );
}
