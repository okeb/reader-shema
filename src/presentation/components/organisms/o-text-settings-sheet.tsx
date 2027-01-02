'use client';

import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import {
  DOCK_PILL,
  DOCK_PILL_ACTIVE,
  DOCK_PILL_IDLE,
  DOCK_SHEET,
} from '@/src/presentation/components/atoms/a-floating-button';
import { dockAway } from '@/src/presentation/lib/dock-away';
import { OptionSchema, type SchemaKind } from '@/src/presentation/components/molecules/m-option-schema';
import { Avatar } from '@/src/presentation/components/atoms/a-avatar';
import { useSessionIndicator } from '@/src/presentation/components/organisms/o-account-provider';
import { useQuizHidden } from '@/src/presentation/stores/quiz-hidden.store';
import { useReaderPreferences } from '@/src/presentation/stores/reader-preferences.store';
import { useThemeCycle } from '@/src/presentation/hooks/use-theme-cycle';
import { appIconPath } from '@/src/shared/constants/brand-logos';
import {
  ACCENT_OPTIONS,
  APP_ICON_OPTIONS,
  AUDIO_VERSE_BUTTON_OPTIONS,
  AVATAR_HARMONY_OPTIONS,
  BOOK_FONT_OPTIONS,
  COLUMN_OPTIONS,
  CROSS_REFS_OPTIONS,
  FONT_OPTIONS,
  LAYOUT_OPTIONS,
  LINE_HEIGHT_OPTIONS,
  MAX_FONT_SIZE,
  MEASURE_OPTIONS,
  MIN_FONT_SIZE,
  READING_TINT_OPTIONS,
  REVISION_MARKS_OPTIONS,
  type ColumnCount,
  type OriginLayers,
  type ReadingLayout,
} from '@/src/shared/constants/reader-preferences';
import type { Theme } from '@/src/shared/constants/theme';

const THEME_OPTIONS: { key: Theme; label: string }[] = [
  { key: 'light', label: 'Clair' },
  { key: 'dark', label: 'Sombre' },
  { key: 'system', label: 'Système' },
];

const LAYOUT_LABEL: Record<ReadingLayout, string> = {
  flowing: 'Paragraphe',
  verses: 'Versets',
  plain: 'Texte seul',
};

/** Intitulé d'un réglage. */
function Label({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p id={id} className="mb-2 mt-[18px] text-[15px] font-semibold">
      {children}
    </p>
  );
}

/**
 * Choix unique en pastilles rondes au style du dock (spec 57) : ton plus clair, l'active en orange
 * (spec 51 : ne doit pas ressembler à des onglets).
 */
function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
  fontOf,
  schema,
}: {
  label: string;
  value: T | undefined;
  options: { key: T; label: string }[];
  onChange: (v: T) => void;
  /** Police propre à chaque option (choix de police : l'option s'écrit dans sa police). */
  fontOf?: (key: T) => string;
  /** Schéma au trait de chaque option : le choix s'affiche alors en cartes illustrées. */
  schema?: SchemaKind;
}) {
  if (schema) {
    // Cartes illustrées (spec 51, « Schémas des options ») : 4 par ligne pour 4 choix, sinon 3.
    return (
      <>
        <Label>{label}</Label>
        <div
          role="group"
          aria-label={label}
          className={cn('grid gap-2', options.length === 4 ? 'grid-cols-4' : 'grid-cols-3')}
        >
          {options.map((o) => {
            const active = o.key === value;
            return (
              <button
                key={String(o.key)}
                type="button"
                aria-pressed={active}
                onClick={() => onChange(o.key)}
                className={cn(
                  'group flex min-w-0 flex-col items-center gap-1.5 rounded-[14px] p-1.5 pb-2 transition-colors',
                  active ? 'bg-primary/10 ring-2 ring-primary' : 'bg-foreground/[0.06] hover:bg-primary/10',
                )}
              >
                <span className="block aspect-[64/44] w-full">
                  <OptionSchema kind={schema} value={o.key} />
                </span>
                <span
                  className={cn(
                    'w-full truncate text-center font-sans text-[11px] font-medium leading-none',
                    active ? 'text-primary' : 'text-foreground group-hover:text-primary',
                  )}
                >
                  {o.label}
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  }
  return (
    <>
      <Label>{label}</Label>
      <div role="group" aria-label={label} className="flex flex-wrap gap-2">
        {options.map((o) => {
          const active = o.key === value;
          return (
            <button
              key={String(o.key)}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.key)}
              style={fontOf ? { fontFamily: fontOf(o.key) } : undefined}
              className={cn(DOCK_PILL, active ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </>
  );
}

/**
 * Section repliable du bloc des réglages (spec 51) : icône, titre et chevron, comme l'ancien « Plus
 * de réglages ». Les sections sont séparées par un filet fin.
 */
function Section({ title, icon, children }: { title: string; icon: string; children: ReactNode }) {
  return (
    <details className="group border-t border-white/[8%] first:border-t-0">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-3 px-3.5 text-[15px] font-semibold transition-colors hover:bg-primary/10 hover:text-primary group-open:text-primary [&::-webkit-details-marker]:hidden">
        <Icon icon={icon} aria-hidden className="h-5 w-5 shrink-0" />
        <span className="flex-1">{title}</span>
        <Icon
          icon="hugeicons:arrow-down-01"
          aria-hidden
          className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="px-3.5 pb-4">{children}</div>
    </details>
  );
}

/** Réglage oui ou non : un interrupteur (spec 51). */
function Switch({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onChange}
      className="-mx-2.5 mt-3 flex min-h-[60px] w-[calc(100%+1.25rem)] items-center justify-between gap-4 rounded-[14px] px-2.5 text-left transition-colors hover:bg-primary/10"
    >
      <span>
        <span className="block text-[15px] font-semibold">{label}</span>
        {hint && <span className="mt-0.5 block font-sans text-[13px] text-muted-foreground">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-8 w-[52px] shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-foreground/[0.15]',
        )}
      >
        <span
          className={cn(
            'absolute left-[3px] top-[3px] h-[26px] w-[26px] rounded-full bg-white shadow-sm transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}

/**
 * « Sous chaque mot du texte » (spec 55) : trois cases à combiner, le mot grec ou hébreu, sa
 * prononciation et son numéro Strong. Rien n'est coché au départ ; le choix est gardé.
 */
function OriginLayersChoice({ language, available }: { language: 'Grec' | 'Hébreu'; available: boolean }) {
  const layers = useReaderPreferences((s) => s.originLayers);
  const setOriginLayer = useReaderPreferences((s) => s.setOriginLayer);
  const options: { key: keyof OriginLayers; label: string; glyph: string }[] = [
    { key: 'word', label: language, glyph: language === 'Grec' ? 'α' : 'א' },
    { key: 'pron', label: 'Prononciation', glyph: 'Aa' },
    { key: 'num', label: 'Numéro', glyph: '#' },
  ];
  return (
    <div role="group" aria-labelledby="origin-layers-label">
      <Label id="origin-layers-label">Sous chaque mot du texte</Label>
      {available ? (
        <div className="flex flex-wrap gap-2">
          {options.map((o) => {
            const on = Boolean(layers?.[o.key]);
            return (
              <button
                key={o.key}
                type="button"
                role="checkbox"
                aria-checked={on}
                onClick={() => setOriginLayer(o.key, !on)}
                className={cn(DOCK_PILL, 'flex items-center gap-2', on ? DOCK_PILL_ACTIVE : DOCK_PILL_IDLE)}
              >
                <span
                  aria-hidden
                  className={cn(
                    'grid h-5 w-5 place-items-center rounded-[6px] text-[11px]',
                    on ? 'bg-primary text-primary-foreground' : 'bg-foreground/[0.12]',
                  )}
                >
                  {on ? <Icon icon="hugeicons:tick-02" className="h-3.5 w-3.5" /> : <span className="font-serif">{o.glyph}</span>}
                </span>
                {o.label}
              </button>
            );
          })}
        </div>
      ) : (
        <p className="font-sans text-[13px] text-muted-foreground">
          Pas disponible pour cette version de la Bible.
        </p>
      )}
    </div>
  );
}

/** Pastille ronde (couleur, icône, avatar) : l'active est cerclée d'orange, comme dans le dock. */
function Swatch({
  label,
  active,
  onClick,
  style,
  children,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      style={style}
      className={cn(
        'grid h-11 w-11 place-items-center overflow-hidden rounded-full border-4 border-[#1f1e1c] transition-shadow',
        active ? 'outline outline-2 outline-primary' : 'ring-1 ring-white/15 hover:ring-primary/60',
      )}
    >
      {children}
    </button>
  );
}

interface TextSettingsSheetProps {
  /** Ouverte. Le parent fait d'abord descendre le dock (`openAfterDock`), spec 57. */
  open: boolean;
  onClose: () => void;
  /** Disposition (paragraphe, versets, texte seul) : seulement en lecture continue. */
  showLayout?: boolean;
  /** Langue d'origine du passage, pour « Sous chaque mot du texte » (spec 55). */
  originLanguage?: 'Grec' | 'Hébreu';
  /** Mots d'origine disponibles (lecture continue, version avec ses Strong). */
  originAvailable?: boolean;
  /**
   * Un chapitre est affiché derrière : la feuille reste à mi-hauteur et le voile s'efface au premier
   * réglage, pour voir le rendu en direct (spec 51).
   */
  livePreview?: boolean;
}

/**
 * Feuille « Texte et affichage » du téléphone (spec 51) : la roue de la barre du haut et le panneau
 * « Aa » du dock fusionnent ici. La taille du texte et le thème sont visibles ; le reste est replié
 * sous « Plus de réglages ». Voile sombre derrière, comme le carnet ; dans le lecteur, il s'efface au
 * premier réglage (`livePreview`).
 *
 * Aucun réglage n'est supprimé. Restent sur ordinateur seulement, comme avant : la variante du logo
 * et l'aide des raccourcis clavier. Lit et écrit `useReaderPreferences` et le thème (`next-themes`).
 */
export function TextSettingsSheet({
  open,
  onClose,
  showLayout = true,
  originLanguage = 'Grec',
  originAvailable = true,
  livePreview = false,
}: TextSettingsSheetProps) {
  const prefs = useReaderPreferences();
  const { theme, setTheme, mounted } = useThemeCycle();
  const session = useSessionIndicator();
  const showAvatar = session.active === true && session.userId !== null;
  // « Plus de réglages » : replié à chaque ouverture de la feuille.
  const [moreOpen, setMoreOpen] = useState(false);
  useEffect(() => {
    if (!open) setMoreOpen(false);
  }, [open]);
  // Premier réglage modifié depuis l'ouverture : le voile s'efface. Il n'est remis qu'à l'ouverture
  // suivante ou une fois la feuille sortie, sinon il clignoterait pendant la fermeture.
  const [adjusted, setAdjusted] = useState(false);
  useEffect(() => {
    if (!open) return;
    setAdjusted(false);
    return useReaderPreferences.subscribe(() => setAdjusted(true));
  }, [open]);
  const sizePct = ((prefs.fontSize - MIN_FONT_SIZE) / (MAX_FONT_SIZE - MIN_FONT_SIZE)) * 100;
  const openAccount = () => {
    onClose();
    window.dispatchEvent(new Event('bym:open-account'));
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Texte et affichage"
      onExited={() => {
        setAdjusted(false);
        dockAway(false);
      }}
      clearBackdrop={livePreview && adjusted}
      className={cn(DOCK_SHEET, 'px-5', livePreview && 'max-h-[min(calc(88dvh-12px),max(52dvh,340px))]')}
    >
      <label htmlFor="text-size" className="mb-2 mt-1 block text-[15px] font-semibold">
        Taille du texte
      </label>
      <div className="flex items-center gap-3.5 font-serif">
        <button
          type="button"
          aria-label="Texte plus petit"
          disabled={prefs.fontSize <= MIN_FONT_SIZE}
          onClick={() => prefs.setFontSize(prefs.fontSize - 1)}
          className="grid h-11 w-11 place-items-center rounded-full text-base transition-colors hover:bg-primary/10 hover:text-primary disabled:opacity-30"
        >
          A
        </button>
        {/* Curseur sans bordure ; la poignée affiche la taille, mise à jour pendant le glissement. */}
        <div className="relative flex h-11 flex-1 items-center">
          <input
            id="text-size"
            type="range"
            min={MIN_FONT_SIZE}
            max={MAX_FONT_SIZE}
            value={prefs.fontSize}
            aria-valuetext={`${prefs.fontSize} pixels`}
            onChange={(e) => prefs.setFontSize(Number(e.target.value))}
            style={{
              background: `linear-gradient(to right, hsl(var(--primary)) ${sizePct}%, hsl(var(--foreground) / 0.15) 0)`,
            }}
            className={cn(
              'h-1.5 w-full cursor-pointer appearance-none rounded-full border-0 outline-none',
              '[&::-webkit-slider-thumb]:h-8 [&::-webkit-slider-thumb]:w-8 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-0 [&::-webkit-slider-thumb]:bg-primary [&::-webkit-slider-thumb]:shadow-[0_1px_4px_rgba(0,0,0,0.4)]',
              '[&::-moz-range-thumb]:h-8 [&::-moz-range-thumb]:w-8 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-primary',
              '[&::-moz-range-track]:border-0 [&::-moz-range-track]:bg-transparent',
              'focus-visible:[&::-webkit-slider-thumb]:ring-2 focus-visible:[&::-webkit-slider-thumb]:ring-white/70',
            )}
          />
          {/* Valeur posée sur la poignée (32 px) : même calcul que le navigateur pour sa position. */}
          <span
            aria-hidden
            className="pointer-events-none absolute top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center font-sans text-[13px] font-semibold tabular-nums text-primary-foreground"
            style={{ left: `calc(${sizePct / 100} * (100% - 2rem) + 1rem)` }}
          >
            {prefs.fontSize}
          </span>
        </div>
        <button
          type="button"
          aria-label="Texte plus grand"
          disabled={prefs.fontSize >= MAX_FONT_SIZE}
          onClick={() => prefs.setFontSize(prefs.fontSize + 1)}
          className="grid h-11 w-11 place-items-center rounded-full text-[26px] transition-colors hover:bg-primary/10 hover:text-primary disabled:opacity-30"
        >
          A
        </button>
      </div>

      <Choice
        label="Thème"
        value={mounted ? ((theme as Theme | undefined) ?? 'system') : undefined}
        options={THEME_OPTIONS}
        onChange={(t) => {
          setTheme(t);
          setAdjusted(true); // le thème n'est pas dans le store des réglages
        }}
        schema="theme"
      />

      <OriginLayersChoice language={originLanguage} available={originAvailable} />

      <hr className="mt-5 border-0 border-t border-white/[8%]" />
      {/* « Plus de réglages » déplie, avec une animation, le bloc des autres réglages rangés par
          thème en sections repliables (spec 51). */}
      <button
        type="button"
        aria-expanded={moreOpen}
        aria-controls="text-settings-more"
        onClick={() => setMoreOpen((o) => !o)}
        className="-mx-2.5 mt-2 flex min-h-12 w-[calc(100%+1.25rem)] items-center gap-1.5 rounded-[14px] px-2.5 font-semibold text-primary transition-colors hover:bg-primary/10"
      >
        Plus de réglages
        <Icon
          icon="hugeicons:arrow-down-01"
          aria-hidden
          className={cn('h-4 w-4 transition-transform duration-300', moreOpen && 'rotate-180')}
        />
      </button>
      <div
        id="text-settings-more"
        inert={!moreOpen}
        className={cn(
          'grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out motion-reduce:transition-none',
          moreOpen ? 'mt-2 grid-rows-[1fr] opacity-100' : 'mt-0 grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div
            className={cn(
              'overflow-hidden rounded-[18px] bg-foreground/[0.05] transition-transform duration-300 ease-out',
              moreOpen ? 'translate-y-0' : '-translate-y-2',
            )}
          >
            <Section title="Polices" icon="hugeicons:text-font">
                <Choice
                  label="Police"
                  value={prefs.font}
                  options={FONT_OPTIONS.map((o) => ({ key: o.key, label: o.label }))}
                  onChange={prefs.setFont}
                  fontOf={(k) => FONT_OPTIONS.find((o) => o.key === k)?.cssValue ?? ''}
                />
                <Choice
                  label="Police du livre"
                  value={prefs.bookFont}
                  options={BOOK_FONT_OPTIONS.map((o) => ({ key: o.key, label: o.label }))}
                  onChange={prefs.setBookFont}
                  fontOf={(k) => BOOK_FONT_OPTIONS.find((o) => o.key === k)?.cssValue ?? ''}
                />
            </Section>
            <Section title="Espacement du texte" icon="hugeicons:paragraph-spacing">
                <Choice
                  label="Interligne"
                  value={prefs.lineHeight}
                  options={LINE_HEIGHT_OPTIONS.map((o) => ({ key: o.key, label: o.label }))}
                  onChange={prefs.setLineHeight}
                  schema="lineHeight"
                />
                <Choice
                  label="Largeur"
                  value={prefs.measure}
                  options={MEASURE_OPTIONS}
                  onChange={prefs.setMeasure}
                  schema="measure"
                />
                {showLayout && (
                  <Choice
                    label="Disposition"
                    value={prefs.layout}
                    options={LAYOUT_OPTIONS.map((l) => ({ key: l, label: LAYOUT_LABEL[l] }))}
                    onChange={prefs.setLayout}
                    schema="layout"
                  />
                )}
                {/* Colonnes : comme dans le panneau d'ordinateur, seulement à partir des petites tablettes. */}
                <div className="hidden sm:block">
                  <Choice
                    label="Colonnes"
                    value={prefs.columns}
                    options={COLUMN_OPTIONS.map((c) => ({ key: c, label: String(c) }))}
                    onChange={(c) => prefs.setColumns(c as ColumnCount)}
                    schema="columns"
                  />
                </div>
            </Section>
            <Section title="Couleur" icon="hugeicons:paint-board">
                <Choice
                  label="Fond de lecture"
                  value={prefs.readingTint}
                  options={READING_TINT_OPTIONS}
                  onChange={prefs.setReadingTint}
                  schema="tint"
                />
                <Label>Couleur d&apos;accent</Label>
                <div role="group" aria-label="Couleur d'accent" className="flex flex-wrap gap-2.5">
                  {ACCENT_OPTIONS.map((o) => (
                    <Swatch
                      key={o.key}
                      label={o.label}
                      active={o.key === prefs.accent}
                      onClick={() => prefs.setAccent(o.key)}
                      style={{ backgroundColor: `hsl(${o.light})` }}
                    />
                  ))}
                </div>
            </Section>
            <Section title="Logo" icon="hugeicons:shapes">
                <Label>Icône</Label>
                <div role="group" aria-label="Icône" className="flex flex-wrap gap-2.5">
                  {APP_ICON_OPTIONS.map((o) => {
                    const p = appIconPath(o.key);
                    return (
                      <Swatch key={o.key} label={o.label} active={o.key === prefs.appIcon} onClick={() => prefs.setAppIcon(o.key)}>
                        {p ? (
                          <Image src={p} alt="" width={48} height={48} className="h-full w-full object-contain" />
                        ) : (
                          <Icon icon="hugeicons:shuffle" className="h-5 w-5 text-muted-foreground" />
                        )}
                      </Swatch>
                    );
                  })}
                </div>
                {showAvatar && (
                  <>
                    <Label>Avatar</Label>
                    <div role="group" aria-label="Avatar" className="flex flex-wrap gap-2.5">
                      {AVATAR_HARMONY_OPTIONS.map((o) => (
                        <Swatch
                          key={o.key}
                          label={o.label}
                          active={o.key === prefs.avatarHarmony}
                          onClick={() => prefs.setAvatarHarmony(o.key)}
                        >
                          <Avatar seed={session.userId ?? ''} harmony={o.key} className="h-full w-full" />
                        </Swatch>
                      ))}
                    </div>
                  </>
                )}
            </Section>
            <Section title="Repères dans le texte" icon="hugeicons:note-01">
                <Choice
                  label="Renvois"
                  value={prefs.crossRefsMode}
                  options={CROSS_REFS_OPTIONS}
                  onChange={prefs.setCrossRefsMode}
                  schema="crossRefs"
                />
                <Choice
                  label="Audio des versets"
                  value={prefs.audioVerseButton}
                  options={AUDIO_VERSE_BUTTON_OPTIONS}
                  onChange={prefs.setAudioVerseButton}
                  schema="audio"
                />
                <Choice
                  label="Versets révisés"
                  value={prefs.revisionMarks}
                  options={REVISION_MARKS_OPTIONS}
                  onChange={prefs.setRevisionMarks}
                  schema="revisions"
                />
            </Section>
            <Section title="Lecture" icon="hugeicons:book-open-01">
                <Switch
                  label="Mode focus"
                  hint="Le reste de l'écran s'efface autour du texte"
                  checked={prefs.focusMode}
                  onChange={prefs.toggleFocus}
                />
                <Switch
                  label="Suivre la lecture"
                  hint="Pendant l'écoute, la page défile avec le verset lu"
                  checked={prefs.followAudio}
                  onChange={() => prefs.setFollowAudio(!prefs.followAudio)}
                />
                <Switch
                  label="Questions en lisant"
                  hint="Sur quelques chapitres, une question sur le texte"
                  checked={prefs.quizEnabled}
                  onChange={() => {
                    // Rallumer le réglage fait réapparaître les questions masquées (spec 54).
                    if (!prefs.quizEnabled) useQuizHidden.getState().clear();
                    prefs.toggleQuiz();
                  }}
                />
                <Switch
                  label="Réduire les animations"
                  checked={prefs.reduceMotion}
                  onChange={() => prefs.setReduceMotion(!prefs.reduceMotion)}
                />
            </Section>
          </div>
        </div>
      </div>

      {/* Compte (spec 22) : en bas de la feuille. */}
      {session.active === false && (
        <button
          type="button"
          onClick={openAccount}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary/10 font-semibold text-primary transition-colors hover:bg-primary/20"
        >
          <Icon icon="hugeicons:user-circle" aria-hidden className="h-5 w-5" />
          Se connecter
        </button>
      )}
      {session.active === true && (
        <button
          type="button"
          onClick={openAccount}
          className="mt-6 flex min-h-12 w-full items-center gap-2.5 rounded-[14px] border-t border-white/[8%] px-2.5 pt-3 text-left transition-colors hover:bg-primary/10"
        >
          {showAvatar ? (
            <Avatar seed={session.userId ?? ''} harmony={prefs.avatarHarmony} className="h-8 w-8" />
          ) : (
            <Icon icon="hugeicons:user-check-02" aria-hidden className="h-5 w-5 text-muted-foreground" />
          )}
          <span className="min-w-0 flex-1 truncate">{session.email ?? 'Compte'}</span>
          <Icon icon="hugeicons:arrow-right-01" aria-hidden className="h-4 w-4 text-muted-foreground" />
        </button>
      )}
    </BottomSheet>
  );
}

export default TextSettingsSheet;
