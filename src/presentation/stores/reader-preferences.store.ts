'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import {
  type ReaderPreferences,
  READER_PREFS_DEFAULTS,
  READER_PREFS_STORAGE_KEY,
  FONT_OPTIONS,
  BOOK_FONT_OPTIONS,
  ACCENT_OPTIONS,
  accentVars,
  clampFontSize,
  type ReaderFont,
  type BookFont,
  type ColumnCount,
  type ReadingLayout,
  type LineHeightKey,
  type MeasureKey,
  type CrossRefsMode,
  type AudioVerseButtonMode,
  type RevisionMarksMode,
  type LogoStyle,
  type AppIconKey,
  type AccentKey,
  type ReadingTint,
  type AvatarHarmony,
  type OriginLayers,
  type VoiceEraseMode,
  hasOriginLayer,
  AVATAR_HARMONY_OPTIONS,
} from '@/src/shared/constants/reader-preferences';
import { jsonStorage } from './multi-key-storage';

// --- Application des vars CSS (côté client uniquement) -------------------------

function applyFontVar(font: ReaderFont) {
  if (typeof document === 'undefined') return;
  const opt = FONT_OPTIONS.find((o) => o.key === font) ?? FONT_OPTIONS[0];
  document.documentElement.style.setProperty('--font-reader', opt.cssValue);
}

function applyBookFontVar(bookFont: BookFont) {
  if (typeof document === 'undefined') return;
  const opt = BOOK_FONT_OPTIONS.find((o) => o.key === bookFont) ?? BOOK_FONT_OPTIONS[0];
  document.documentElement.style.setProperty('--font-book', opt.cssValue);
}

function applyAccentVar(accent: AccentKey) {
  if (typeof document === 'undefined') return;
  const { light, dark } = accentVars(accent);
  const d = document.documentElement.style;
  d.setProperty('--accent-light', light);
  d.setProperty('--accent-dark', dark);
}

function applyReadingTint(tint: ReadingTint) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('reading-sepia', tint === 'sepia');
}

function applyReduceMotion(on: boolean) {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('reduce-motion', on);
}

/** Applique toutes les vars CSS dérivées des préférences (au rehydrate + sur changement). */
function applyAllVars(p: ReaderPreferences) {
  applyFontVar(p.font);
  applyBookFontVar(p.bookFont);
  applyAccentVar(p.accent);
  applyReadingTint(p.readingTint);
  applyReduceMotion(p.reduceMotion);
}

/**
 * Applique un jeu de préférences distant (sync) dans le store + rafraîchit les vars CSS.
 * Exporté pour l'adaptateur de sync opt-in `readerPrefs` (spec 22 §4.2).
 */
export function applyReaderPrefs(p: Partial<ReaderPreferences>) {
  const next = { ...READER_PREFS_DEFAULTS, ...pickPrefs(useReaderPreferences.getState()), ...p };
  useReaderPreferences.setState({ ...next, hydrated: true });
  applyAllVars(next);
}

// --- Store ---------------------------------------------------------------------

interface ReaderPrefsState extends ReaderPreferences {
  hydrated: boolean;
  update: (patch: Partial<ReaderPreferences>) => void;
  setFont: (font: ReaderFont) => void;
  setBookFont: (bookFont: BookFont) => void;
  setFontSize: (size: number) => void;
  setColumns: (columns: ColumnCount) => void;
  setLayout: (layout: ReadingLayout) => void;
  setLineHeight: (lineHeight: LineHeightKey) => void;
  setMeasure: (measure: MeasureKey) => void;
  setCrossRefsMode: (mode: CrossRefsMode) => void;
  setAudioVerseButton: (mode: AudioVerseButtonMode) => void;
  setRevisionMarks: (mode: RevisionMarksMode) => void;
  setLogoStyle: (style: LogoStyle) => void;
  setAppIcon: (icon: AppIconKey) => void;
  setAccent: (accent: AccentKey) => void;
  setReadingTint: (tint: ReadingTint) => void;
  setReduceMotion: (on: boolean) => void;
  setFocusMode: (on: boolean) => void;
  toggleFocus: () => void;
  toggleQuiz: () => void;
  setStrongOriginalText: (on: boolean) => void;
  /** Coche ou décoche une ligne sous les mots ; un choix non vide devient le « dernier choix ». */
  setOriginLayer: (key: keyof OriginLayers, on: boolean) => void;
  /** Remplace toutes les lignes (ex. « Afficher sous tout le texte », ou la croix du rappel). */
  setOriginLayers: (layers: OriginLayers) => void;
  setAvatarHarmony: (harmony: AvatarHarmony) => void;
  setFollowAudio: (on: boolean) => void;
  /** Effacement du trait des paroles à la fermeture du « qui parle » : des deux côtés ou depuis la gauche. */
  setVoiceErase: (mode: VoiceEraseMode) => void;
}

/** Extrait l'objet `ReaderPreferences` plat depuis l'état du store (format verbatim persisté). */
function pickPrefs(s: ReaderPreferences): ReaderPreferences {
  return {
    font: s.font,
    bookFont: s.bookFont,
    fontSize: s.fontSize,
    columns: s.columns,
    layout: s.layout,
    lineHeight: s.lineHeight,
    measure: s.measure,
    focusMode: s.focusMode,
    crossRefsMode: s.crossRefsMode,
    audioVerseButton: s.audioVerseButton,
    revisionMarks: s.revisionMarks,
    logoStyle: s.logoStyle,
    appIcon: s.appIcon,
    accent: s.accent,
    readingTint: s.readingTint,
    reduceMotion: s.reduceMotion,
    quizEnabled: s.quizEnabled,
    strongOriginalText: s.strongOriginalText,
    originLayers: s.originLayers,
    originLastLayers: s.originLastLayers,
    avatarHarmony: s.avatarHarmony,
    followAudio: s.followAudio,
    voiceErase: s.voiceErase,
  };
}

export const useReaderPreferences = create<ReaderPrefsState>()(
  persist(
    immer((set) => ({
      ...READER_PREFS_DEFAULTS,
      hydrated: false,

      update: (patch) => set((s) => { Object.assign(s, patch); }),

      setFont: (font) => { applyFontVar(font); set((s) => { s.font = font; }); },
      setBookFont: (bookFont) => { applyBookFontVar(bookFont); set((s) => { s.bookFont = bookFont; }); },
      setFontSize: (size) => set((s) => { s.fontSize = clampFontSize(size); }),
      setColumns: (columns) => set((s) => { s.columns = columns; }),
      setLayout: (layout) => set((s) => { s.layout = layout; }),
      setLineHeight: (lineHeight) => set((s) => { s.lineHeight = lineHeight; }),
      setMeasure: (measure) => set((s) => { s.measure = measure; }),
      setCrossRefsMode: (crossRefsMode) => set((s) => { s.crossRefsMode = crossRefsMode; }),
      setAudioVerseButton: (audioVerseButton) => set((s) => { s.audioVerseButton = audioVerseButton; }),
      setRevisionMarks: (revisionMarks) => set((s) => { s.revisionMarks = revisionMarks; }),
      setLogoStyle: (logoStyle) => set((s) => { s.logoStyle = logoStyle; }),
      setAppIcon: (appIcon) => set((s) => { s.appIcon = appIcon; }),
      setAccent: (accent) => { applyAccentVar(accent); set((s) => { s.accent = accent; }); },
      setReadingTint: (readingTint) => { applyReadingTint(readingTint); set((s) => { s.readingTint = readingTint; }); },
      setReduceMotion: (reduceMotion) => { applyReduceMotion(reduceMotion); set((s) => { s.reduceMotion = reduceMotion; }); },
      setFocusMode: (focusMode) => set((s) => { s.focusMode = focusMode; }),
      toggleFocus: () => set((s) => { s.focusMode = !s.focusMode; }),
      toggleQuiz: () => set((s) => { s.quizEnabled = !s.quizEnabled; }),
      setStrongOriginalText: (strongOriginalText) => set((s) => { s.strongOriginalText = strongOriginalText; }),
      setOriginLayer: (key, on) =>
        set((s) => {
          s.originLayers = { ...(s.originLayers ?? READER_PREFS_DEFAULTS.originLayers), [key]: on };
          if (hasOriginLayer(s.originLayers)) s.originLastLayers = { ...s.originLayers };
        }),
      setOriginLayers: (layers) =>
        set((s) => {
          s.originLayers = { ...layers };
          if (hasOriginLayer(layers)) s.originLastLayers = { ...layers };
        }),
      setAvatarHarmony: (avatarHarmony) => set((s) => { s.avatarHarmony = avatarHarmony; }),
      setFollowAudio: (followAudio) => set((s) => { s.followAudio = followAudio; }),
      setVoiceErase: (voiceErase) => set((s) => { s.voiceErase = voiceErase; }),
    })),
    {
      name: READER_PREFS_STORAGE_KEY,
      storage: createJSONStorage(() => jsonStorage),
      // On persiste uniquement les champs de préférences (pas hydrated ni les actions).
      partialize: pickPrefs,
      version: 4,
      // v0 → v1 : remplacement des générateurs d'avatar (minidenticons/playful → app externe
      // profil-generator-one). On retire l'ancien champ `avatarStyle` et on rabat toute variante
      // héritée non valide (beam/marble/pixel/sunset/ring/bauhaus) sur la variante par défaut.
      // v1 → v2 : remplacement de la variante `dev` par `identicon` (grid=8, harmony=complementary).
      // v2 → v3 : retrait de la variante `icon_center` (remplacée par `random` figé grid=8,
      // harmony=analogous).
      // v3 → v4 : refonte du modèle — la préférence passe de `avatarVariant` (variante d'image) à
      // `avatarHarmony` (règle d'harmonie de couleurs). Tous les avatars utilisent désormais
      // identicon+grid=8 ; seule l'harmonie change. On mappe chaque ancienne variante vers une
      // harmonie équivalente puis on supprime `avatarVariant`.
      migrate: (persisted, version) => {
        const p = { ...(persisted ?? {}) } as Record<string, unknown> & Partial<ReaderPreferences>;
        if (version < 1) {
          delete p.avatarStyle;
        }
        if (version < 4) {
          // Mappe l'ancienne variante d'avatar vers la nouvelle harmonie de couleurs.
          const legacyVariant = p.avatarVariant as string | undefined;
          const harmonyMap: Record<string, AvatarHarmony> = {
            dev: 'complementary',
            identicon: 'complementary',
            random: 'analogous',
            geometric: 'analogous',
            icon_center: 'analogous',
            wave: 'analogous',
            gradient_pixel: 'monochromatic',
          };
          p.avatarHarmony = (legacyVariant && harmonyMap[legacyVariant]) || 'complementary';
          // Vérifie que l'harmonie héritée (déjà en v4) est valide ; sinon valeur par défaut.
          const valid = AVATAR_HARMONY_OPTIONS.map((o) => o.key);
          if (!valid.includes(p.avatarHarmony as AvatarHarmony)) {
            p.avatarHarmony = 'complementary';
          }
          delete p.avatarVariant;
        }
        return p as unknown as ReaderPrefsState;
      },
      onRehydrateStorage: () => (state) => {
        if (state) {
          state.hydrated = true;
          applyAllVars(state);
        }
      },
    },
  ),
);

/** Accès hors React (ex. data-transfer, OG). */
export const getReaderPrefs = () => pickPrefs(useReaderPreferences.getState());

export { ACCENT_OPTIONS };
