'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import type { Study } from '@/src/domain/entities/study.entity';
import type { Note } from '@/src/domain/entities';
import { BIBLE_BOOKS, getBookById } from '@/src/shared/constants/bible-books';
import { getVersion } from '@/src/shared/constants/bible-versions';
import { authClient } from '@/lib/auth/client';
import { useStudies } from '@/src/presentation/stores/studies.store';
import { useAnnotations } from '@/src/presentation/stores/annotations.store';
import { useVersesText } from '@/src/presentation/hooks/use-verses-text';
import { DOCK_PILL, DOCK_PILL_ACTIVE, DOCK_PILL_IDLE, DOCK_SHEET } from '@/src/presentation/components/atoms/a-floating-button';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { useAccountAvailability } from '@/src/presentation/components/organisms/o-account-provider';

export type NotebookTab = 'etudes' | 'surlignes' | 'notes';

/** Ce que le carnet ouvre : un onglet, et éventuellement une étude. */
export interface NotebookTarget {
  tab: NotebookTab;
  studyId?: string;
}

interface NotebookSheetProps {
  target: NotebookTarget | null;
  onClose: () => void;
  onExited?: () => void;
  /** Version lue : celle des surlignages montrés. */
  version: string;
  /** Ouvre le passage dans la lecture (le carnet se ferme). */
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
  /** Modifie une note (l'éditeur s'ouvre, puis le carnet revient sur les notes). */
  onEditNote: (noteId: string) => void;
  /** Ouvre l'historique de lecture. */
  onOpenHistory: () => void;
}

const TABS: { key: NotebookTab; label: string }[] = [
  { key: 'etudes', label: 'Études' },
  { key: 'surlignes', label: 'Surlignés' },
  { key: 'notes', label: 'Notes' },
];

const bookOrder = new Map(BIBLE_BOOKS.map((b, i) => [b.id, i]));
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** Lien-référence : ouvre le passage dans la lecture. */
function RefLink({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="self-start text-left font-sans text-[13px] font-semibold text-primary underline-offset-4 hover:underline"
    >
      {label}
    </button>
  );
}

/** Message d'un onglet vide : le geste à faire, avec les mots exacts des boutons. */
function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-[16px] bg-foreground/[0.05] px-4 py-6 text-center font-sans text-[14px] leading-relaxed text-muted-foreground">{children}</p>;
}

/**
 * Le carnet (spec 48) : un seul lieu pour tout ce que le lecteur garde. Trois onglets :
 *  - **Études** : une carte par étude, avec ses premières références (six au plus) ; toucher la
 *    carte ouvre l'étude (versets dans l'ordre, à monter, descendre ou retirer) ;
 *  - **Surlignés** : les versets surlignés de la version lue, rangés par chapitre, la couleur sur
 *    les lignes du texte ;
 *  - **Notes** : la note d'abord, puis la référence et deux lignes du passage.
 * En bas : l'historique, et « Retrouver sur tous vos appareils » sans compte connecté.
 */
export function NotebookSheet({ target, onClose, onExited, version, onOpenPassage, onEditNote, onOpenHistory }: NotebookSheetProps) {
  const open = target != null;
  const [tab, setTab] = useState<NotebookTab>('etudes');
  const [studyId, setStudyId] = useState<string | null>(null);

  // Chaque ouverture repart de la cible demandée.
  useEffect(() => {
    if (!target) return;
    setTab(target.tab);
    setStudyId(target.studyId ?? null);
  }, [target]);

  const studies = useStudies((s) => s.studies);
  const setLastOpened = useStudies((s) => s.setLastOpened);
  const notesMap = useAnnotations((s) => s.notes);
  const notes = useMemo(() => Object.values(notesMap).sort((a, b) => b.updatedAt - a.updatedAt), [notesMap]);
  const study = studyId ? studies.find((s) => s.id === studyId) ?? null : null;

  useEffect(() => {
    if (open && study) setLastOpened(study.id);
  }, [open, study, setLastOpened]);

  const { authEnabled } = useAccountAvailability();
  const session = authClient.useSession();
  const signedIn = !!session.data?.user;

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      onExited={onExited}
      title={study ? study.name : 'Mon carnet'}
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      {study ? (
        <StudyDetail study={study} notes={notes} onBack={() => setStudyId(null)} onOpenPassage={onOpenPassage} />
      ) : (
        <>
          <div role="tablist" aria-label="Mon carnet" className="mb-4 flex gap-2">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`carnet-tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls={`carnet-panel-${t.key}`}
                onClick={() => setTab(t.key)}
                className={cn(DOCK_PILL, 'flex-1 px-2', tab === t.key ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div role="tabpanel" id={`carnet-panel-${tab}`} aria-labelledby={`carnet-tab-${tab}`}>
            {tab === 'etudes' && <StudiesTab studies={studies} notes={notes} onOpen={(id) => setStudyId(id)} />}
            {tab === 'surlignes' && <HighlightsTab version={version} onOpenPassage={onOpenPassage} />}
            {tab === 'notes' && <NotesTab notes={notes} onEditNote={onEditNote} onOpenPassage={onOpenPassage} />}
          </div>
          <div className="mt-5 flex flex-col gap-1 border-t border-white/[8%] pt-3">
            <button
              type="button"
              onClick={onOpenHistory}
              className="flex h-11 items-center gap-2 rounded-full px-3 font-sans text-[14px] text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
            >
              <Icon icon="hugeicons:clock-01" aria-hidden className="h-[18px] w-[18px]" />
              <span className="flex-1 text-left">Historique de lecture</span>
              <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-4 w-4 text-muted-foreground" />
            </button>
            {authEnabled && !signedIn && (
              <button
                type="button"
                onClick={() => window.dispatchEvent(new Event('bym:open-account'))}
                className="flex h-11 items-center gap-2 rounded-full px-3 font-sans text-[14px] text-primary transition-colors hover:bg-primary/10"
              >
                <Icon icon="hugeicons:cloud-sync" aria-hidden className="h-[18px] w-[18px]" />
                <span className="flex-1 text-left">Retrouver sur tous vos appareils</span>
              </button>
            )}
          </div>
        </>
      )}
    </BottomSheet>
  );
}

/** Notes liées à une étude : celles qui touchent un de ses versets (calculé, jamais enregistré). */
function notesOfStudy(study: Study, notes: Note[]): Note[] {
  const ids = new Set(study.verses.map((v) => v.id));
  return notes.filter((n) => n.verses.some((v) => ids.has(v.verseId)));
}

function StudiesTab({ studies, notes, onOpen }: { studies: Study[]; notes: Note[]; onOpen: (id: string) => void }) {
  const createStudy = useStudies((s) => s.createStudy);
  const [name, setName] = useState('');
  return (
    <div className="flex flex-col gap-3">
      {studies.length === 0 ? (
        <Empty>
          Aucune étude pour l'instant. Touche un verset, puis « Étude », pour l'y ranger. Tu peux aussi en créer une ici.
        </Empty>
      ) : (
        <ul className="flex flex-col gap-2">
          {studies.map((s) => {
            const refs = s.verses.slice(0, 6).map((v) => v.reference);
            const n = notesOfStudy(s, notes).length;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onOpen(s.id)}
                  className="flex w-full flex-col gap-1 rounded-[16px] bg-foreground/[0.06] px-4 py-3 text-left transition-colors hover:bg-primary/10"
                >
                  <span className="flex items-center gap-2">
                    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: s.color }} />
                    <span className="min-w-0 flex-1 truncate font-sans text-[16px] font-semibold text-foreground">{s.name}</span>
                    <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-4 w-4 text-muted-foreground" />
                  </span>
                  {refs.length > 0 && (
                    <span className="truncate font-sans text-[13px] text-foreground/80">
                      {refs.join(', ')}
                      {s.verses.length > 6 && '…'}
                    </span>
                  )}
                  <span className="font-sans text-[12px] text-muted-foreground">
                    {plural(s.verses.length, 'verset')}
                    {n > 0 && `, ${plural(n, 'note')}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form
        className="flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          createStudy(name.trim());
          setName('');
        }}
      >
        <label htmlFor="carnet-new-study" className="sr-only">
          Nom de la nouvelle étude
        </label>
        <input
          id="carnet-new-study"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nouvelle étude…"
          maxLength={60}
          className="h-11 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[15px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button type="submit" disabled={!name.trim()} className={cn(DOCK_PILL, 'bg-primary/10 font-semibold text-primary hover:bg-primary/20 disabled:opacity-40')}>
          Créer
        </button>
      </form>
    </div>
  );
}

function StudyDetail({
  study,
  notes,
  onBack,
  onOpenPassage,
}: {
  study: Study;
  notes: Note[];
  onBack: () => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}) {
  const { moveVerse, removeVerses, renameStudy, removeStudy } = useStudies.getState();
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(study.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const studyNotes = notesOfStudy(study, notes);
  const iconBtn =
    'grid h-9 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:opacity-30';

  return (
    <div className="flex flex-col gap-3">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 flex h-9 w-fit items-center gap-1 rounded-full px-2 font-sans text-[13px] font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-4 w-4" />
        Études
      </button>
      <p className="font-sans text-[13px] text-muted-foreground">
        {plural(study.verses.length, 'verset')}
        {studyNotes.length > 0 && `, ${plural(studyNotes.length, 'note')}`}
      </p>
      {study.verses.length === 0 ? (
        <Empty>Cette étude est vide. Touche un verset, puis « Étude », et coche « {study.name} ».</Empty>
      ) : (
        <ol className="flex flex-col gap-2">
          {study.verses.map((v, i) => {
            const vNotes = notes.filter((n) => n.verses.some((r) => r.verseId === v.id));
            return (
              <li key={v.id} className="flex gap-2 rounded-[16px] bg-foreground/[0.06] py-2.5 pl-4 pr-1.5">
                <div className="min-w-0 flex-1">
                  {v.bookId && v.chapter != null ? (
                    <RefLink label={v.reference} onClick={() => onOpenPassage(v.bookId!, v.chapter!, v.verse)} />
                  ) : (
                    <span className="font-sans text-[13px] font-semibold">{v.reference}</span>
                  )}
                  <p className="mt-0.5 line-clamp-2 font-serif text-[15px] leading-snug text-foreground/90">{v.text}</p>
                  {vNotes.map((n) => (
                    <p key={n.id} className="mt-1.5 flex gap-1.5 font-sans text-[13px] text-muted-foreground">
                      <Icon icon="hugeicons:note-edit" aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      <span className="line-clamp-2">{n.text}</span>
                    </p>
                  ))}
                </div>
                <div className="flex shrink-0 flex-col items-center">
                  <button type="button" className={iconBtn} disabled={i === 0} aria-label={`Monter ${v.reference}`} onClick={() => moveVerse(study.id, i, i - 1)}>
                    <Icon icon="hugeicons:arrow-up-01" aria-hidden className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    className={iconBtn}
                    disabled={i === study.verses.length - 1}
                    aria-label={`Descendre ${v.reference}`}
                    onClick={() => moveVerse(study.id, i, i + 1)}
                  >
                    <Icon icon="hugeicons:arrow-down-01" aria-hidden className="h-4 w-4" />
                  </button>
                  <button type="button" className={iconBtn} aria-label={`Retirer ${v.reference} de l'étude`} onClick={() => removeVerses(study.id, [v.id])}>
                    <Icon icon="hugeicons:cancel-01" aria-hidden className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      )}
      <div className="mt-2 flex flex-col gap-2 border-t border-white/[8%] pt-3">
        {renaming ? (
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              renameStudy(study.id, name);
              setRenaming(false);
            }}
          >
            <label htmlFor="carnet-rename" className="sr-only">
              Nouveau nom de l'étude
            </label>
            <input
              id="carnet-rename"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={60}
              className="h-11 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[15px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
            />
            <button type="submit" disabled={!name.trim()} className={cn(DOCK_PILL, DOCK_PILL_ACTIVE, 'disabled:opacity-40')}>
              Renommer
            </button>
          </form>
        ) : (
          <div className="flex gap-2">
            <button type="button" onClick={() => setRenaming(true)} className={cn(DOCK_PILL, DOCK_PILL_IDLE, 'flex-1')}>
              Renommer
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirmDelete) return setConfirmDelete(true);
                removeStudy(study.id);
                onBack();
              }}
              className={cn(
                DOCK_PILL,
                'flex-1',
                confirmDelete ? 'bg-destructive/15 font-semibold text-destructive' : 'bg-foreground/[0.08] text-foreground hover:bg-destructive/10 hover:text-destructive',
              )}
            >
              {confirmDelete ? 'Confirmer la suppression' : "Supprimer l'étude"}
            </button>
          </div>
        )}
        {confirmDelete && (
          <p role="status" className="font-sans text-[12px] text-muted-foreground">
            Les versets restent dans la Bible et dans tes autres études ; seule cette liste disparaît.
          </p>
        )}
      </div>
    </div>
  );
}

function HighlightsTab({ version, onOpenPassage }: { version: string; onOpenPassage: (bookId: string, chapter: number, verse?: number) => void }) {
  const highlights = useAnnotations((s) => s.highlights);
  const items = useMemo(() => {
    const prefix = `${version}:`;
    const out: { key: string; id: string; bookId: string; chapter: number; verse: number; color: string }[] = [];
    for (const [key, color] of Object.entries(highlights)) {
      if (!key.startsWith(prefix) || !color) continue;
      const parts = key.slice(prefix.length).split(':');
      const verse = Number(parts.pop());
      const chapter = Number(parts.pop());
      const bookId = parts.join(':');
      if (!getBookById(bookId) || !Number.isFinite(chapter) || !Number.isFinite(verse)) continue;
      out.push({ key, id: `${bookId}:${chapter}:${verse}`, bookId, chapter, verse, color });
    }
    return out.sort(
      (a, b) => (bookOrder.get(a.bookId) ?? 0) - (bookOrder.get(b.bookId) ?? 0) || a.chapter - b.chapter || a.verse - b.verse,
    );
  }, [highlights, version]);
  const { data: texts, isLoading } = useVersesText(version, items.map(({ id, bookId, chapter, verse }) => ({ id, bookId, chapter, verse })));

  if (items.length === 0) {
    return <Empty>Aucun verset surligné en {getVersion(version).shortLabel}. Touche un verset, puis une couleur sous « Surligner ».</Empty>;
  }

  const groups: { title: string; bookId: string; chapter: number; list: typeof items }[] = [];
  for (const it of items) {
    const last = groups[groups.length - 1];
    if (last && last.bookId === it.bookId && last.chapter === it.chapter) last.list.push(it);
    else groups.push({ title: `${getBookById(it.bookId)?.name ?? it.bookId} ${it.chapter}`, bookId: it.bookId, chapter: it.chapter, list: [it] });
  }

  return (
    <div className="flex flex-col gap-5">
      <p className="font-sans text-[12px] text-muted-foreground">En {getVersion(version).label}</p>
      {groups.map((g) => (
        <section key={`${g.bookId}:${g.chapter}`} className="flex flex-col gap-2">
          <h3 className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{g.title}</h3>
          {g.list.map((it) => (
            <div key={it.key} className="flex flex-col gap-0.5">
              <RefLink label={`${g.title}:${it.verse}`} onClick={() => onOpenPassage(it.bookId, it.chapter, it.verse)} />
              <p className="font-serif text-[16px] leading-[1.7] text-foreground">
                <span
                  className="rounded-[3px] px-0.5 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
                  style={{ backgroundColor: `color-mix(in srgb, ${it.color} 32%, transparent)` }}
                >
                  {texts?.[it.id] ?? (isLoading ? '…' : '')}
                </span>
              </p>
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

function NotesTab({
  notes,
  onEditNote,
  onOpenPassage,
}: {
  notes: Note[];
  onEditNote: (id: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}) {
  if (notes.length === 0) {
    return <Empty>Aucune note pour l'instant. Touche un verset, puis « Noter ».</Empty>;
  }
  return (
    <ul className="flex flex-col gap-2">
      {notes.map((n) => {
        const anchor = n.verses[0];
        const last = n.verses[n.verses.length - 1];
        const follows =
          !!anchor &&
          n.verses.every((v, i) => v.bookId === anchor.bookId && v.chapter === anchor.chapter && v.verse === anchor.verse + i);
        const reference = !anchor
          ? ''
          : n.verses.length === 1
            ? anchor.reference
            : follows
              ? `${anchor.reference}-${last.verse}`
              : `${anchor.reference} et ${plural(n.verses.length - 1, 'autre verset')}`;
        return (
          <li key={n.id} className="rounded-[16px] bg-foreground/[0.06] px-4 py-3">
            <button type="button" onClick={() => onEditNote(n.id)} className="w-full text-left" aria-label={`Modifier la note : ${n.text.slice(0, 60)}`}>
              <p className="line-clamp-4 whitespace-pre-line font-sans text-[15px] leading-snug text-foreground">{n.text || 'Note vide'}</p>
            </button>
            {anchor && (
              <div className="mt-2">
                <RefLink label={reference} onClick={() => onOpenPassage(anchor.bookId, anchor.chapter, anchor.verse)} />
                <p className="line-clamp-2 font-serif text-[14px] leading-snug text-muted-foreground">{n.verses.map((v) => v.text).join(' ')}</p>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
