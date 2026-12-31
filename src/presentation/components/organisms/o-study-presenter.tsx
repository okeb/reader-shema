'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { Note } from '@/src/domain/entities';
import { useStudies } from '@/src/presentation/stores/studies.store';
import { useAnnotations } from '@/src/presentation/stores/annotations.store';
import { PRESENT_SIZES, usePresenter } from '@/src/presentation/stores/presenter.store';
import { useFocusTrap } from '@/src/presentation/hooks/use-focus-trap';
import { useScrollLock } from '@/src/presentation/hooks/use-scroll-lock';

const plural = (n: number, w: string) => `${n} ${w}${n > 1 ? 's' : ''}`;

/** Garde l'écran allumé tant que `on` ; si le téléphone refuse, on continue sans rien dire. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | null = null;
    let cancelled = false;
    const request = async () => {
      try {
        const l = await navigator.wakeLock.request('screen');
        if (cancelled) void l.release();
        else lock = l;
      } catch {
        /* refusé (batterie faible, onglet caché…) : la présentation continue */
      }
    };
    // Le verrou tombe quand l'onglet passe en arrière-plan : on le redemande au retour.
    const onVisible = () => {
      if (document.visibilityState === 'visible') void request();
    };
    void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
    };
  }, [on]);
}

interface StudyPresenterProps {
  /** Étude présentée ; null : fermé. */
  studyId: string | null;
  /** « Quitter » : retour à l'étude. */
  onClose: () => void;
}

/**
 * Présenter une étude (spec 50) : plein écran, fond sombre, l'aide-mémoire de celui qui parle.
 * D'abord l'ouverture (titre, versets, nombre de notes), puis un verset à la fois, en très grand,
 * sa note dessous. Flèches, balayage, ou clavier (→ ← Page suivante Page précédente). « Notes »
 * masque les notes pour montrer l'écran ; A− et A+ règlent la taille, gardée. L'écran reste allumé.
 */
export function StudyPresenter({ studyId, onClose }: StudyPresenterProps) {
  const open = studyId != null;
  const study = useStudies((s) => s.studies.find((x) => x.id === studyId) ?? null);
  const notesMap = useAnnotations((s) => s.notes);
  const sizeIndex = usePresenter((s) => s.sizeIndex);
  const smaller = usePresenter((s) => s.smaller);
  const larger = usePresenter((s) => s.larger);
  const [index, setIndex] = useState(-1);
  const [showNotes, setShowNotes] = useState(true);
  const ref = useRef<HTMLDivElement>(null);
  useScrollLock(open);
  useFocusTrap(open, ref);
  useWakeLock(open);

  useEffect(() => {
    if (open) {
      setIndex(-1);
      setShowNotes(true);
    }
  }, [open, studyId]);

  const verses = study?.verses ?? [];
  const total = verses.length;

  // Notes de chaque verset : une note sous le premier de ses versets, dans l'ordre de l'étude.
  const notesByVerse = useMemo(() => {
    const map = new Map<string, Note[]>();
    const all = Object.values(notesMap).sort((a, b) => a.updatedAt - b.updatedAt);
    for (const n of all) {
      const ids = new Set(n.verses.map((r) => r.verseId));
      const first = verses.find((v) => ids.has(v.id));
      if (first) map.set(first.id, [...(map.get(first.id) ?? []), n]);
    }
    return map;
  }, [notesMap, verses]);

  const prev = useCallback(() => setIndex((i) => Math.max(-1, i - 1)), []);
  const next = useCallback(() => setIndex((i) => Math.min(total - 1, i + 1)), [total]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        prev();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, next, prev, onClose]);

  // Balayage horizontal : un doigt, franc, plus horizontal que vertical.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length !== 1) return;
    touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const t = touch.current;
    touch.current = null;
    if (!t) return;
    const dx = e.changedTouches[0].clientX - t.x;
    const dy = e.changedTouches[0].clientY - t.y;
    if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    if (dx < 0) next();
    else prev();
  };

  if (!open || !study || typeof document === 'undefined') return null;

  const current = index >= 0 ? verses[index] : null;
  const following = index + 1 < total ? verses[index + 1] : null;
  const roundBtn =
    'grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/[0.1] text-white transition-colors hover:bg-primary/20 hover:text-primary disabled:pointer-events-none disabled:opacity-30';
  const barBtn =
    'grid h-11 w-11 place-items-center rounded-full font-sans text-[14px] font-semibold text-white transition-colors hover:bg-white/[0.08] disabled:opacity-30';

  return createPortal(
    <div
      ref={ref}
      role="dialog"
      aria-modal="true"
      aria-label={`Présenter : ${study.name}`}
      className="dark fixed inset-0 z-[80] flex flex-col bg-[#141312] text-white"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* Barre du haut */}
      <div className="flex items-center gap-1 px-3 pb-2 pt-[calc(env(safe-area-inset-top,0px)+10px)]">
        <button
          type="button"
          onClick={onClose}
          className="flex h-11 items-center gap-1 rounded-full px-3 font-sans text-[14px] font-medium text-white/90 transition-colors hover:bg-white/[0.08]"
        >
          <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-4 w-4" />
          Quitter
        </button>
        <span className="flex-1" />
        <button
          type="button"
          aria-pressed={showNotes}
          onClick={() => setShowNotes((v) => !v)}
          className={cn(
            'h-11 rounded-full px-3 font-sans text-[14px] font-semibold transition-colors',
            showNotes ? 'text-primary' : 'text-white/60 hover:text-white',
          )}
          title={showNotes ? 'Masquer les notes' : 'Afficher les notes'}
        >
          Notes
        </button>
        <button type="button" onClick={smaller} disabled={sizeIndex === 0} aria-label="Texte plus petit" className={barBtn}>
          A−
        </button>
        <button
          type="button"
          onClick={larger}
          disabled={sizeIndex === PRESENT_SIZES.length - 1}
          aria-label="Texte plus grand"
          className={cn(barBtn, 'text-[17px]')}
        >
          A+
        </button>
      </div>

      {/* Contenu */}
      <div className="mx-auto flex min-h-0 w-full max-w-3xl flex-1 flex-col overflow-y-auto px-6 pb-4 pt-2">
        {current ? (
          <div key={current.id} className="flex flex-1 flex-col animate-in fade-in duration-200">
            <p className="font-sans text-[13px] text-white/55">{study.name}</p>
            <p className="mt-1 font-sans text-[15px] font-semibold text-primary">{current.reference}</p>
            <p
              className="mt-4 font-reader font-medium leading-[1.35] text-white"
              style={{ fontSize: PRESENT_SIZES[sizeIndex] }}
            >
              {current.text}
            </p>
            {showNotes && (notesByVerse.get(current.id) ?? []).length > 0 && (
              <div className="mt-8 border-t border-white/[12%] pt-5">
                {(notesByVerse.get(current.id) ?? []).map((n) => (
                  <p key={n.id} className="mb-3 flex gap-2.5 font-sans text-[17px] leading-relaxed text-white/80">
                    <Icon icon="hugeicons:pencil-edit-01" aria-hidden className="mt-1 h-[18px] w-[18px] shrink-0 text-primary" />
                    <span className="whitespace-pre-line">{n.text}</span>
                  </p>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in duration-200">
            <h2 className="font-serif text-[30px] font-bold leading-tight tracking-tight">{study.name}</h2>
            <ol className="mt-5 flex flex-col divide-y divide-white/[10%]">
              {verses.map((v, i) => {
                const count = (notesByVerse.get(v.id) ?? []).length;
                return (
                  <li key={v.id}>
                    <button
                      type="button"
                      onClick={() => setIndex(i)}
                      className="flex min-h-14 w-full items-center justify-between gap-3 py-3 text-left transition-colors hover:text-primary"
                    >
                      <span className="font-sans text-[17px] font-semibold">{v.reference}</span>
                      {showNotes && count > 0 && <span className="font-sans text-[13px] text-white/55">{plural(count, 'note')}</span>}
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        )}
      </div>

      {/* Avancer */}
      <div className="mx-auto w-full max-w-3xl px-5 pb-[calc(env(safe-area-inset-bottom,0px)+16px)]">
        {current && (
          <div className="mb-3 h-1 overflow-hidden rounded-full bg-white/[0.12]" aria-hidden>
            <div className="h-full rounded-full bg-primary transition-[width] duration-300" style={{ width: `${((index + 1) / total) * 100}%` }} />
          </div>
        )}
        <div className="flex items-center gap-3">
          <button type="button" onClick={prev} disabled={index < 0} aria-label="Verset précédent" className={roundBtn}>
            <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-6 w-6" />
          </button>
          <div className="min-w-0 flex-1 text-center" aria-live="polite">
            <p className="font-sans text-[15px] font-semibold">{current ? `${index + 1} sur ${total}` : plural(total, 'verset')}</p>
            <p className="truncate font-sans text-[13px] text-white/55">
              {current ? (following ? `Ensuite : ${following.reference}` : 'Dernier verset') : verses[0] ? `Premier : ${verses[0].reference}` : ''}
            </p>
          </div>
          <button type="button" onClick={next} disabled={index >= total - 1} aria-label="Verset suivant" className={roundBtn}>
            <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-6 w-6" />
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
