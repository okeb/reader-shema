'use client';

import { showToast } from '@/src/presentation/stores/toast.store';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { StudyMark } from '@/src/presentation/components/atoms/a-study-mark';
import { EmptyState } from '@/src/presentation/components/atoms/a-empty-state';
import { StudyIconPicker } from '@/src/presentation/components/molecules/m-study-icon-picker';
import type { Study, StudyVerse } from '@/src/domain/entities/study.entity';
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
import { PassageSearch } from '@/src/presentation/components/organisms/o-passage-search';
import { copyText } from '@/src/presentation/lib/clipboard';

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
  /** Modifie une note ; l'éditeur s'ouvre, puis le carnet revient sur `returnTo`. */
  onEditNote: (noteId: string, returnTo: NotebookTarget) => void;
  /** Nouvelle note sur un verset d'une étude ; le carnet revient ensuite sur l'étude. */
  onAddNote: (verse: StudyVerse, returnTo: NotebookTarget) => void;
  /** Présente l'étude en plein écran (spec 50). */
  onPresent?: (studyId: string) => void;
  /** Ouvre l'historique de lecture. */
  onOpenHistory: () => void;
  /** Ids bmIdFor de la sélection courante en lecture (spec 60) : pilules vives dans l'onglet Notes. */
  currentVerseIds?: string[];
}

const TABS: { key: NotebookTab; label: string; icon: string }[] = [
  { key: 'etudes', label: 'Études', icon: 'hugeicons:book-open-01' },
  { key: 'surlignes', label: 'Surlignés', icon: 'hugeicons:highlighter' },
  { key: 'notes', label: 'Notes', icon: 'hugeicons:notebook-pen' },
];

const bookOrder = new Map(BIBLE_BOOKS.map((b, i) => [b.id, i]));
const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? 's' : ''}`;

/** « à l'instant », « il y a 5 min », « il y a 2 h », « hier », sinon « le 12 janvier » —
 *  même convention que l'état de synchronisation (m-sync-status.tsx). */
const noteRelative = (ts: number, now: number): string => {
  const s = Math.max(0, Math.round((now - ts) / 1000));
  if (s < 60) return "à l'instant";
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 2) return 'hier';
  return `le ${new Date(ts).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}`;
};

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


/**
 * Le carnet (spec 48) : un seul lieu pour tout ce que le lecteur garde. Trois onglets :
 *  - **Études** : une carte par étude, avec ses premières références (six au plus) ; toucher la
 *    carte ouvre l'étude (versets dans l'ordre, à monter, descendre ou retirer) ;
 *  - **Surlignés** : les versets surlignés de la version lue, rangés par chapitre, la couleur sur
 *    les lignes du texte ;
 *  - **Notes** : la note d'abord, puis la référence et deux lignes du passage.
 * En bas : l'historique, et « Retrouver sur tous vos appareils » sans compte connecté.
 */
export function NotebookSheet({
  target,
  onClose,
  onExited,
  version,
  onOpenPassage,
  onEditNote,
  onAddNote,
  onPresent,
  onOpenHistory,
  currentVerseIds,
}: NotebookSheetProps) {
  const open = target != null;
  const [tab, setTab] = useState<NotebookTab>('etudes');
  // Sens du glissement du contenu : vers la gauche quand on va à un onglet plus à droite.
  const [tabDir, setTabDir] = useState<'left' | 'right'>('right');
  const selectTab = (next: NotebookTab) => {
    if (next === tab) return;
    const i = TABS.findIndex((t) => t.key === tab);
    const j = TABS.findIndex((t) => t.key === next);
    setTabDir(j > i ? 'right' : 'left');
    setTab(next);
  };
  const [studyId, setStudyIdRaw] = useState<string | null>(null);
  const [studyMode, setStudyMode] = useState<StudyMode>('read');
  const setStudyId = (id: string | null) => {
    setStudyIdRaw(id);
    setStudyMode('read');
  };

  // Chaque ouverture repart de la cible demandée.
  useEffect(() => {
    if (!target) return;
    setTab(target.tab);
    setStudyIdRaw(target.studyId ?? null);
    setStudyMode('read');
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
      title={!study ? 'Mon carnet' : studyMode === 'edit' ? "Modifier l'étude" : studyMode === 'add' ? 'Ajouter un verset' : study.name}
      className={cn(DOCK_SHEET, 'px-5 md:mx-auto md:w-full md:max-w-lg')}
    >
      {study ? (
        <StudyDetail
          study={study}
          notes={notes}
          mode={studyMode}
          setMode={setStudyMode}
          version={version}
          onBack={() => setStudyId(null)}
          onOpenPassage={onOpenPassage}
          onEditNote={(id) => onEditNote(id, { tab: 'etudes', studyId: study.id })}
          onAddNote={(v) => onAddNote(v, { tab: 'etudes', studyId: study.id })}
          onPresent={onPresent && (() => onPresent(study.id))}
        />
      ) : (
        <>
          {/* Vrais onglets : un bloc sombre aux coins peu arrondis ; l'onglet choisi a un fond gris. */}
          <div role="tablist" aria-label="Mon carnet" className="mb-4 flex gap-1 rounded-[14px] bg-black/40 p-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                role="tab"
                id={`carnet-tab-${t.key}`}
                aria-selected={tab === t.key}
                aria-controls={`carnet-panel-${t.key}`}
                onClick={() => selectTab(t.key)}
                className={cn(
                  'flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[10px] px-2 font-sans text-[14px] font-medium transition-colors duration-200',
                  tab === t.key
                    ? 'bg-white/[0.12] text-foreground shadow-sm'
                    : 'text-muted-foreground hover:bg-white/[0.05] hover:text-foreground',
                )}
              >
                <Icon icon={t.icon} aria-hidden className="h-[18px] w-[18px] shrink-0" />
                {t.label}
              </button>
            ))}
          </div>
          <div
            key={tab}
            role="tabpanel"
            id={`carnet-panel-${tab}`}
            aria-labelledby={`carnet-tab-${tab}`}
            className={cn(
              'animate-in fade-in duration-300 ease-out motion-reduce:animate-none',
              tabDir === 'right' ? 'slide-in-from-right-6' : 'slide-in-from-left-6',
            )}
          >
            {tab === 'etudes' && <StudiesTab studies={studies} notes={notes} onOpen={(id) => setStudyId(id)} />}
            {tab === 'surlignes' && <HighlightsTab version={version} onOpenPassage={onOpenPassage} />}
            {tab === 'notes' && <NotesTab notes={notes} currentVerseIds={currentVerseIds} onEditNote={(id) => onEditNote(id, { tab: 'notes' })} onOpenPassage={onOpenPassage} />}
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
        <EmptyState icon="hugeicons:book-open-01" title="Aucune étude pour l'instant">
          Touche un verset, puis « Étude », pour l'y ranger. Tu peux aussi en créer une ci-dessous.
        </EmptyState>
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
                    <StudyMark color={s.color} icon={s.icon} />
                    <span className="min-w-0 flex-1 truncate font-sans text-[15px] font-semibold text-foreground">{s.name}</span>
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
          showToast(`Étude « ${name.trim()} » créée`);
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
          className="h-11 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-primary"
        />
        <button type="submit" disabled={!name.trim()} className={cn(DOCK_PILL, 'flex items-center gap-1.5 bg-primary/10 font-semibold text-primary hover:bg-primary/20 disabled:opacity-40')}>
          <Icon icon="hugeicons:add-01" aria-hidden className="h-[18px] w-[18px]" />
          Créer
        </button>
      </form>
    </div>
  );
}

/** Passage d'une note : « Marc 2:5 », « Marc 2:3-5 », ou « Marc 2:3 et 2 autres versets ». */
function noteReference(n: Note): string {
  const anchor = n.verses[0];
  if (!anchor) return '';
  const last = n.verses[n.verses.length - 1];
  const follows = n.verses.every((v, i) => v.bookId === anchor.bookId && v.chapter === anchor.chapter && v.verse === anchor.verse + i);
  if (n.verses.length === 1) return anchor.reference;
  return follows ? `${anchor.reference}-${last.verse}` : `${anchor.reference} et ${plural(n.verses.length - 1, 'autre verset')}`;
}

export type StudyMode = 'read' | 'edit' | 'add';

interface StudyDetailProps {
  study: Study;
  notes: Note[];
  mode: StudyMode;
  setMode: (m: StudyMode) => void;
  version: string;
  onBack: () => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
  onEditNote: (noteId: string) => void;
  onAddNote: (verse: StudyVerse) => void;
  onPresent?: () => void;
}

/**
 * Une étude (spec 49). En lecture : les versets dans l'ordre choisi, en entier, leur surlignage sur
 * les lignes, chaque note sous son verset (une note sur plusieurs versets une seule fois, avec son
 * passage) ; « + Verset » et « Présenter » restent en bas. « Modifier » donne le nom, l'ordre, le
 * retrait (avec « Annuler » six secondes) et la suppression.
 */
function StudyDetail({ study, notes, mode, setMode, version, onBack, onOpenPassage, onEditNote, onAddNote, onPresent }: StudyDetailProps) {
  const { moveVerse, removeVerses, insertVerse, renameStudy, removeStudy, addVerses, setStudyIcon } = useStudies.getState();
  const highlights = useAnnotations((s) => s.highlights);
  const [name, setName] = useState(study.name);
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Choix de l'icône, déplié sous le nom dans « Modifier ».
  const [iconsOpen, setIconsOpen] = useState(false);
  const [removed, setRemoved] = useState<{ verse: StudyVerse; index: number } | null>(null);
  const [copied, setCopied] = useState(false);
  const studyNotes = notesOfStudy(study, notes);

  useEffect(() => {
    setName(study.name);
    setConfirmDelete(false);
    setIconsOpen(false);
  }, [study.name, mode]);

  // « Annuler » reste six secondes.
  useEffect(() => {
    if (!removed) return;
    const t = window.setTimeout(() => setRemoved(null), 6000);
    return () => window.clearTimeout(t);
  }, [removed]);

  // Chaque note se place sous le premier de ses versets dans l'ordre de l'étude.
  const notesByVerse = useMemo(() => {
    const map = new Map<string, Note[]>();
    const covered = new Set<string>();
    for (const n of studyNotes) {
      const ids = new Set(n.verses.map((r) => r.verseId));
      const first = study.verses.find((v) => ids.has(v.id));
      if (!first) continue;
      map.set(first.id, [...(map.get(first.id) ?? []), n]);
      for (const id of ids) covered.add(id);
    }
    return { map, covered };
  }, [studyNotes, study.verses]);

  const saveName = () => {
    if (name.trim() && name.trim() !== study.name) renameStudy(study.id, name);
  };

  const copyAll = async () => {
    const lines: string[] = [study.name, ''];
    for (const v of study.verses) {
      lines.push(v.reference, v.text);
      for (const n of notesByVerse.map.get(v.id) ?? []) lines.push(`— ${n.text}${n.verses.length > 1 ? ` (${noteReference(n)})` : ''}`);
      lines.push('');
    }
    if (await copyText(lines.join('\n').trim())) {
      showToast('Étude copiée');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const undoBar = removed && (
    <div role="status" className="sticky bottom-[64px] z-10 mt-3 flex items-center gap-3 rounded-full bg-foreground/[0.14] py-1.5 pl-4 pr-1.5 font-sans text-[14px] text-foreground backdrop-blur">
      <span className="min-w-0 flex-1 truncate">{removed.verse.reference} retiré de l'étude</span>
      <button
        type="button"
        onClick={() => {
          insertVerse(study.id, removed.verse, removed.index);
          setRemoved(null);
        }}
        className="h-9 rounded-full px-3 font-semibold text-primary transition-colors hover:bg-primary/10"
      >
        Annuler
      </button>
    </div>
  );

  const backRow = (label: string, onClick: () => void, right?: ReactNode) => (
    <div className="flex items-center justify-between">
      <button
        type="button"
        onClick={onClick}
        className="-ml-2 flex h-9 w-fit items-center gap-1 rounded-full px-2 font-sans text-[13px] font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-4 w-4" />
        {label}
      </button>
      {right}
    </div>
  );

  // --- Ajouter un verset : la recherche, puis retour à l'étude ---
  if (mode === 'add') {
    return (
      <div className="flex flex-col gap-3">
        {backRow(study.name, () => setMode('read'))}
        <PassageSearch
          onPick={(p) => {
            addVerses(study.id, [
              {
                id: `${version}:${p.bookId}:${p.chapter}:${p.verse}`,
                version,
                reference: p.reference,
                text: p.text,
                bookId: p.bookId,
                chapter: p.chapter,
                verse: p.verse,
              },
            ]);
            setMode('read');
          }}
          pickedIds={new Set(study.verses.map((v) => v.id))}
        />
      </div>
    );
  }

  // --- Modifier ---
  if (mode === 'edit') {
    const iconBtn =
      'grid h-10 w-10 shrink-0 place-items-center rounded-full text-foreground transition-colors hover:bg-primary/10 hover:text-primary disabled:pointer-events-none disabled:opacity-30';
    return (
      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={study.icon ? "Changer l'icône de l'étude" : "Choisir une icône pour l'étude"}
            aria-expanded={iconsOpen}
            aria-controls="carnet-study-icons"
            onClick={() => setIconsOpen((o) => !o)}
            className={cn(
              'grid h-12 w-12 shrink-0 place-items-center rounded-full bg-foreground/[0.08] transition-colors hover:bg-primary/10',
              iconsOpen && 'ring-2 ring-primary',
            )}
          >
            <StudyMark color={study.color} icon={study.icon} size="md" />
          </button>
          <label htmlFor="carnet-study-name" className="sr-only">
            Nom de l'étude
          </label>
          <input
            id="carnet-study-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={saveName}
            onKeyDown={(e) => e.key === 'Enter' && (e.currentTarget as HTMLInputElement).blur()}
            maxLength={60}
            className="h-12 min-w-0 flex-1 rounded-full border-0 bg-foreground/[0.08] px-4 font-sans text-[16px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-primary"
          />
          <button
            type="button"
            onClick={() => {
              saveName();
              setMode('read');
            }}
            className={cn(DOCK_PILL, DOCK_PILL_ACTIVE, 'px-5')}
          >
            OK
          </button>
        </div>
        {iconsOpen && (
          <div id="carnet-study-icons" className="animate-in fade-in slide-in-from-top-1 duration-200">
            <StudyIconPicker
              color={study.color}
              value={study.icon}
              onChange={(icon) => {
                setStudyIcon(study.id, icon);
                setIconsOpen(false);
              }}
            />
          </div>
        )}
        {study.verses.length > 0 && (
          <ol className="flex flex-col divide-y divide-white/[8%]">
            {study.verses.map((v, i) => (
              <li key={v.id} className="flex items-center gap-1 py-2">
                <div className="min-w-0 flex-1">
                  <p className="font-sans text-[14px] font-semibold text-primary">{v.reference}</p>
                  <p className="truncate font-reader text-[14px] text-muted-foreground">{v.text}</p>
                </div>
                <button type="button" className={iconBtn} disabled={i === 0} aria-label={`Monter ${v.reference}`} onClick={() => moveVerse(study.id, i, i - 1)}>
                  <Icon icon="hugeicons:arrow-up-01" aria-hidden className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  disabled={i === study.verses.length - 1}
                  aria-label={`Descendre ${v.reference}`}
                  onClick={() => moveVerse(study.id, i, i + 1)}
                >
                  <Icon icon="hugeicons:arrow-down-01" aria-hidden className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  className={iconBtn}
                  aria-label={`Retirer ${v.reference} de l'étude`}
                  onClick={() => {
                    removeVerses(study.id, [v.id]);
                    setRemoved({ verse: v, index: i });
                  }}
                >
                  <Icon icon="hugeicons:cancel-01" aria-hidden className="h-5 w-5" />
                </button>
              </li>
            ))}
          </ol>
        )}
        <div className="mt-1 border-t border-white/[8%] pt-3">
          <button
            type="button"
            onClick={() => {
              if (!confirmDelete) return setConfirmDelete(true);
              removeStudy(study.id);
              showToast('Étude supprimée', 'hugeicons:delete-02');
              onBack();
            }}
            className={cn(
              DOCK_PILL,
              'flex w-full items-center justify-center gap-1.5',
              confirmDelete ? 'bg-destructive/15 font-semibold text-destructive' : 'bg-foreground/[0.08] text-foreground hover:bg-destructive/10 hover:text-destructive',
            )}
          >
            <Icon icon="hugeicons:delete-02" aria-hidden className="h-[18px] w-[18px]" />
            {confirmDelete ? 'Toucher encore pour supprimer' : 'Supprimer cette étude'}
          </button>
          {confirmDelete && (
            <p role="status" className="mt-2 font-sans text-[12px] text-muted-foreground">
              Les versets restent dans la Bible, et les notes dans l'onglet Notes ; seule cette étude disparaît.
            </p>
          )}
        </div>
        {undoBar}
      </div>
    );
  }

  // --- Lire ---
  return (
    <div className="flex flex-col gap-3">
      {backRow(
        'Études',
        onBack,
        <button
          type="button"
          onClick={() => setMode('edit')}
          className="flex h-9 items-center gap-1.5 rounded-full px-3 font-sans text-[14px] font-semibold text-primary transition-colors hover:bg-primary/10"
        >
          <Icon icon="hugeicons:edit-02" aria-hidden className="h-4 w-4" />
          Modifier
        </button>,
      )}
      <p className="font-sans text-[13px] text-muted-foreground">
        {plural(study.verses.length, 'verset')}
        {studyNotes.length > 0 && `, ${plural(studyNotes.length, 'note')}`}
      </p>
      {study.verses.length === 0 ? (
        <EmptyState icon="hugeicons:book-02" title="Cette étude est vide">
          Touche « + Verset » pour en chercher un, ou touche un verset dans la lecture, puis « Étude ».
        </EmptyState>
      ) : (
        <ol className="flex flex-col divide-y divide-white/[8%]">
          {study.verses.map((v) => {
            const color = highlights[v.id];
            const vNotes = notesByVerse.map.get(v.id) ?? [];
            return (
              <li key={v.id} className="flex flex-col gap-1 py-3">
                {v.bookId && v.chapter != null ? (
                  <RefLink label={v.reference} onClick={() => onOpenPassage(v.bookId!, v.chapter!, v.verse)} />
                ) : (
                  <span className="font-sans text-[13px] font-semibold">{v.reference}</span>
                )}
                <p className="font-reader text-[15px] leading-[1.6] text-foreground">
                  {color ? (
                    <span
                      className="rounded-[3px] px-0.5 [box-decoration-break:clone] [-webkit-box-decoration-break:clone]"
                      style={{ backgroundColor: `color-mix(in srgb, ${color} 32%, transparent)` }}
                    >
                      {v.text}
                    </span>
                  ) : (
                    v.text
                  )}
                </p>
                {vNotes.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => onEditNote(n.id)}
                    aria-label={`Modifier la note : ${n.text.slice(0, 60)}`}
                    className="flex gap-2 text-left font-sans text-[14px] leading-snug text-foreground/85 transition-colors hover:text-primary"
                  >
                    <Icon icon="hugeicons:pencil-edit-01" aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span className="whitespace-pre-line">
                      {n.text || 'Note vide'}
                      {n.verses.length > 1 && <span className="text-muted-foreground"> · {noteReference(n)}</span>}
                    </span>
                  </button>
                ))}
                {vNotes.length === 0 && !notesByVerse.covered.has(v.id) && v.bookId && v.chapter != null && v.verse != null && (
                  <button
                    type="button"
                    onClick={() => onAddNote(v)}
                    className="flex w-fit items-center gap-2 font-sans text-[13px] text-muted-foreground transition-colors hover:text-primary"
                  >
                    <Icon icon="hugeicons:pencil-edit-01" aria-hidden className="h-4 w-4" />
                    Ajouter une note
                  </button>
                )}
              </li>
            );
          })}
        </ol>
      )}
      {study.verses.length > 0 && (
        <button
          type="button"
          onClick={copyAll}
          className="flex h-10 w-fit items-center gap-2 rounded-full px-1 font-sans text-[14px] text-foreground transition-colors hover:text-primary"
        >
          <Icon icon={copied ? 'hugeicons:checkmark-circle-02' : 'hugeicons:copy-01'} aria-hidden className={cn('h-[18px] w-[18px]', copied && 'text-green-500')} />
          {copied ? 'Étude copiée' : "Copier toute l'étude"}
        </button>
      )}
      {/* Fixes en bas de la feuille. */}
      <div className="sticky bottom-0 z-10 -mx-5 mt-1 flex gap-2 bg-[#1f1e1c] px-5 pb-1 pt-3">
        <button type="button" onClick={() => setMode('add')} className={cn(DOCK_PILL, DOCK_PILL_IDLE, 'flex items-center gap-1.5 px-5')}>
          <Icon icon="hugeicons:add-01" aria-hidden className="h-[18px] w-[18px]" />
          Verset
        </button>
        {onPresent && (
          <button
            type="button"
            onClick={onPresent}
            disabled={study.verses.length === 0}
            className={cn(DOCK_PILL, 'flex flex-1 items-center justify-center gap-2 bg-primary font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-40')}
          >
            <Icon icon="hugeicons:presentation-bar-chart-01" aria-hidden className="h-[18px] w-[18px]" />
            Présenter
          </button>
        )}
      </div>
      {undoBar}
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
    return (
      <EmptyState icon="hugeicons:highlighter" title={`Aucun verset surligné en ${getVersion(version).shortLabel}`}>
        Touche un verset, puis une couleur sous « Surligner ».
      </EmptyState>
    );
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
              <p className="font-serif text-[15px] leading-[1.6] text-foreground">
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
  currentVerseIds,
  onEditNote,
  onOpenPassage,
}: {
  notes: Note[];
  /** Ids bmIdFor de la sélection courante en lecture — les pilules correspondantes sont vives. */
  currentVerseIds?: string[];
  onEditNote: (id: string) => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}) {
  // La note en lecture seule (chevron) ; vide ou disparue → la liste.
  const [consultId, setConsultId] = useState<string | null>(null);
  if (consultId && notes.some((n) => n.id === consultId)) {
    const note = notes.find((n) => n.id === consultId)!;
    return (
      <NoteConsult
        note={note}
        onBack={() => setConsultId(null)}
        onEdit={() => {
          setConsultId(null);
          onEditNote(note.id);
        }}
        onOpenPassage={onOpenPassage}
      />
    );
  }
  if (notes.length === 0) {
    return (
      <EmptyState icon="hugeicons:notebook-pen" title="Aucune note pour l'instant">
        Touche un verset, puis « Noter ». Tes notes se retrouvent ici.
      </EmptyState>
    );
  }
  const live = (verseId: string) => currentVerseIds?.includes(verseId) ?? false;
  return (
    <ul className="divide-y divide-white/[8%]">
      {notes.map((n) => (
        <li key={n.id} className="flex items-start gap-1 py-2">
          <div className="min-w-0 flex-1">
            <p className="pb-0.5 font-sans text-[11px] leading-none text-muted-foreground opacity-70">
              Modifiée {noteRelative(n.updatedAt, Date.now())}
            </p>
            <button
              type="button"
              onClick={() => onEditNote(n.id)}
              className="w-full py-1 text-left"
              aria-label={`Modifier la note : ${n.text.slice(0, 60)}`}
            >
              <p className="line-clamp-3 whitespace-pre-line font-sans text-[14px] leading-snug text-foreground">{n.text || 'Note vide'}</p>
            </button>
            {n.verses.length > 0 && (
              <div className="flex flex-wrap gap-1 pb-1">
                {n.verses.map((v) => (
                  <button
                    key={v.verseId}
                    type="button"
                    onClick={() => onOpenPassage(v.bookId, v.chapter, v.verse)}
                    className={cn(DOCK_PILL, live(v.verseId) ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE, 'h-9 text-[13px]')}
                  >
                    {v.reference}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setConsultId(n.id)}
            aria-label={`Consulter la note : ${n.text.slice(0, 60)}`}
            className="mt-1 grid h-11 w-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
          >
            <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-5 w-5" />
          </button>
        </li>
      ))}
    </ul>
  );
}

/**
 * La note en lecture seule (chevron, spec 60) : le texte complet, puis chaque verset en pilule
 * vive avec son texte. Toucher une pilule ouvre le passage ; « Modifier » ouvre l'éditeur.
 */
function NoteConsult({
  note,
  onBack,
  onEdit,
  onOpenPassage,
}: {
  note: Note;
  onBack: () => void;
  onEdit: () => void;
  onOpenPassage: (bookId: string, chapter: number, verse?: number) => void;
}) {
  const anchor = note.verses[0];
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 mb-1 flex h-11 items-center gap-1 rounded-full pl-1.5 pr-3 font-sans text-[14px] font-medium text-primary transition-colors hover:bg-primary/10"
      >
        <Icon icon="hugeicons:arrow-left-01" aria-hidden className="h-5 w-5" />
        Retour aux notes
      </button>
      <h3 className="truncate font-serif text-[16px] font-semibold text-foreground">{anchor?.reference ?? 'Note'}</h3>
      <p className="mt-2 whitespace-pre-line font-sans text-[15px] leading-relaxed text-foreground">{note.text || 'Note vide'}</p>
      {note.verses.length > 0 && (
        <>
          <h4 className="mt-5 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {plural(note.verses.length, 'Verset')} de la note
          </h4>
          <ul className="divide-y divide-white/[8%]">
            {note.verses.map((v) => (
              <li key={v.verseId} className="py-3">
                <button
                  type="button"
                  onClick={() => onOpenPassage(v.bookId, v.chapter, v.verse)}
                  className={cn(DOCK_PILL, DOCK_PILL_ACTIVE, 'h-9 text-[13px]')}
                >
                  {v.reference}
                </button>
                <p className="mt-2 font-reader text-[14px] leading-[1.55] text-muted-foreground">{v.text || v.reference}</p>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="mt-5 flex">
        <button type="button" onClick={onEdit} className={cn(DOCK_PILL, DOCK_PILL_IDLE)}>
          Modifier
        </button>
      </div>
    </div>
  );
}
