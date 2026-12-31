'use client';

import type { CSSProperties, ReactNode } from 'react';
import Image from 'next/image';
import { Icon } from '@iconify/react';
import { cn } from '@/lib/utils';
import { BottomSheet } from '@/src/presentation/components/molecules/m-bottom-sheet';
import { Avatar } from '@/src/presentation/components/atoms/a-avatar';
import { useSessionIndicator } from '@/src/presentation/components/organisms/o-account-provider';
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
 * Choix unique en boutons ronds, l'actif cerclé (spec 51 : ne doit pas ressembler à des onglets).
 */
function Choice<T extends string | number>({
  label,
  value,
  options,
  onChange,
  fontOf,
}: {
  label: string;
  value: T | undefined;
  options: { key: T; label: string }[];
  onChange: (v: T) => void;
  /** Police propre à chaque option (choix de police : l'option s'écrit dans sa police). */
  fontOf?: (key: T) => string;
}) {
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
              className={cn(
                'h-[46px] rounded-full px-4 text-[15px] transition-colors',
                active ? 'border-2 border-foreground font-semibold' : 'border border-border hover:bg-foreground/5',
              )}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </>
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
      className="mt-3.5 flex min-h-[60px] w-full items-center justify-between gap-4 text-left"
    >
      <span>
        <span className="block font-semibold">{label}</span>
        {hint && <span className="block text-[15px] text-muted-foreground">{hint}</span>}
      </span>
      <span
        aria-hidden
        className={cn(
          'relative h-8 w-[52px] shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-muted-foreground/50',
        )}
      >
        <span
          className={cn(
            'absolute left-[3px] top-[3px] h-[26px] w-[26px] rounded-full bg-background transition-transform',
            checked && 'translate-x-5',
          )}
        />
      </span>
    </button>
  );
}

/** Pastille ronde (couleur, icône, avatar) : l'active est cerclée. */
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
        'grid h-11 w-11 place-items-center overflow-hidden rounded-full border-4 border-background',
        active ? 'outline outline-2 outline-foreground' : 'ring-1 ring-black/10 dark:ring-white/15',
      )}
    >
      {children}
    </button>
  );
}

interface TextSettingsSheetProps {
  open: boolean;
  onClose: () => void;
  /** Disposition (paragraphe, versets, texte seul) : seulement en lecture continue. */
  showLayout?: boolean;
}

/**
 * Feuille « Texte et affichage » du téléphone (spec 51) : la roue de la barre du haut et le panneau
 * « Aa » du dock fusionnent ici. La taille du texte et le thème sont visibles ; le reste est replié
 * sous « Plus de réglages ». Sans voile : on voit l'effet en direct sur le texte.
 *
 * Aucun réglage n'est supprimé. Restent sur ordinateur seulement, comme avant : la variante du logo
 * et l'aide des raccourcis clavier. Lit et écrit `useReaderPreferences` et le thème (`next-themes`).
 */
export function TextSettingsSheet({ open, onClose, showLayout = true }: TextSettingsSheetProps) {
  const prefs = useReaderPreferences();
  const { theme, setTheme, mounted } = useThemeCycle();
  const session = useSessionIndicator();
  const showAvatar = session.active === true && session.userId !== null;
  const openAccount = () => {
    onClose();
    window.dispatchEvent(new Event('bym:open-account'));
  };

  return (
    <BottomSheet open={open} onClose={onClose} title="Texte et affichage" clear>
      <label htmlFor="text-size" className="mb-2 mt-1 block text-[15px] font-semibold">
        Taille du texte
      </label>
      <div className="flex items-center gap-3.5 font-serif">
        <button
          type="button"
          aria-label="Texte plus petit"
          disabled={prefs.fontSize <= MIN_FONT_SIZE}
          onClick={() => prefs.setFontSize(prefs.fontSize - 1)}
          className="grid h-11 w-8 place-items-center text-base disabled:opacity-30"
        >
          A
        </button>
        <input
          id="text-size"
          type="range"
          min={MIN_FONT_SIZE}
          max={MAX_FONT_SIZE}
          value={prefs.fontSize}
          aria-valuetext={`${prefs.fontSize} pixels`}
          onChange={(e) => prefs.setFontSize(Number(e.target.value))}
          className="h-11 flex-1 cursor-pointer accent-primary"
        />
        <button
          type="button"
          aria-label="Texte plus grand"
          disabled={prefs.fontSize >= MAX_FONT_SIZE}
          onClick={() => prefs.setFontSize(prefs.fontSize + 1)}
          className="grid h-11 w-8 place-items-center text-[26px] disabled:opacity-30"
        >
          A
        </button>
      </div>

      <Choice
        label="Thème"
        value={mounted ? ((theme as Theme | undefined) ?? 'system') : undefined}
        options={THEME_OPTIONS}
        onChange={setTheme}
      />

      <details className="group mt-3">
        <summary className="flex min-h-12 cursor-pointer list-none items-center gap-1.5 font-semibold text-primary [&::-webkit-details-marker]:hidden">
          Plus de réglages
          <Icon icon="hugeicons:arrow-down-01" aria-hidden className="h-4 w-4 transition-transform group-open:rotate-180" />
        </summary>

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
        <Choice
          label="Interligne"
          value={prefs.lineHeight}
          options={LINE_HEIGHT_OPTIONS.map((o) => ({ key: o.key, label: o.label }))}
          onChange={prefs.setLineHeight}
        />
        <Choice label="Largeur" value={prefs.measure} options={MEASURE_OPTIONS} onChange={prefs.setMeasure} />
        <Choice
          label="Fond de lecture"
          value={prefs.readingTint}
          options={READING_TINT_OPTIONS}
          onChange={prefs.setReadingTint}
        />
        {showLayout && (
          <Choice
            label="Disposition"
            value={prefs.layout}
            options={LAYOUT_OPTIONS.map((l) => ({ key: l, label: LAYOUT_LABEL[l] }))}
            onChange={prefs.setLayout}
          />
        )}
        {/* Colonnes : comme dans le panneau d'ordinateur, seulement à partir des petites tablettes. */}
        <div className="hidden sm:block">
          <Choice
            label="Colonnes"
            value={prefs.columns}
            options={COLUMN_OPTIONS.map((c) => ({ key: c, label: String(c) }))}
            onChange={(c) => prefs.setColumns(c as ColumnCount)}
          />
        </div>
        <Choice label="Renvois" value={prefs.crossRefsMode} options={CROSS_REFS_OPTIONS} onChange={prefs.setCrossRefsMode} />
        <Choice
          label="Audio des versets"
          value={prefs.audioVerseButton}
          options={AUDIO_VERSE_BUTTON_OPTIONS}
          onChange={prefs.setAudioVerseButton}
        />
        <Choice
          label="Versets révisés"
          value={prefs.revisionMarks}
          options={REVISION_MARKS_OPTIONS}
          onChange={prefs.setRevisionMarks}
        />
        <Switch
          label="Mode focus"
          hint="Le reste de l'écran s'efface autour du texte"
          checked={prefs.focusMode}
          onChange={prefs.toggleFocus}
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

        <Switch
          label="Réduire les animations"
          checked={prefs.reduceMotion}
          onChange={() => prefs.setReduceMotion(!prefs.reduceMotion)}
        />
        <Switch
          label="Questions en lisant"
          hint="Sur quelques chapitres, une question sur le texte"
          checked={prefs.quizEnabled}
          onChange={prefs.toggleQuiz}
        />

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
      </details>

      {/* Compte (spec 22) : en bas de la feuille. */}
      {session.active === false && (
        <button
          type="button"
          onClick={openAccount}
          className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground font-semibold text-background"
        >
          <Icon icon="hugeicons:user-circle" aria-hidden className="h-5 w-5" />
          Se connecter
        </button>
      )}
      {session.active === true && (
        <button
          type="button"
          onClick={openAccount}
          className="mt-6 flex min-h-12 w-full items-center gap-2.5 border-t border-border pt-3 text-left"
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
