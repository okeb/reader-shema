import type { ChapterVerse } from '@/src/domain/entities';
import type { ChapterScenes, SpeechBounds, SpeechKind } from '@/src/shared/constants/chapter-scenes';
import { SPEAKERS, speakerName } from '@/src/shared/constants/chapter-scenes/speakers';

/** Une parole située dans un verset. */
export interface VoiceSpan {
  verse: number;
  start: number;
  end: number;
  by: readonly string[];
  kind: SpeechKind;
}

/** Un passage : des paroles du même personnage dans des versets qui se suivent. */
export interface VoicePassage {
  from: number;
  to: number;
  by: readonly string[];
  kind: SpeechKind;
}

export interface Voice {
  id: string;
  spans: VoiceSpan[];
  passages: VoicePassage[];
}

/** Apostrophes et espaces ramenées à une forme simple, avec la position d'origine de chaque signe. */
function normalize(text: string): { plain: string; at: number[] } {
  let plain = '';
  const at: number[] = [];
  for (let i = 0; i < text.length; i++) {
    let ch = text[i];
    if (ch === '’') ch = "'";
    if (/\s/.test(ch)) {
      if (plain === '' || plain.endsWith(' ')) continue;
      ch = ' ';
    }
    plain += ch;
    at.push(i);
  }
  return { plain, at };
}

/** Bornes d'une parole dans le verset ; le verset entier si ses mots ne s'y trouvent plus. */
function locate(text: string, bounds: SpeechBounds | undefined, after: number): [number, number] {
  if (!bounds) return [0, text.length];
  const { plain, at } = normalize(text);
  const skip = at.findIndex((i) => i >= after);
  const a = plain.indexOf(bounds[0], Math.max(skip, 0));
  if (a < 0) return [0, text.length];
  if (!bounds[1]) return [at[a], text.length];
  const b = plain.indexOf(bounds[1], a);
  return [at[a], b < 0 ? text.length : at[b + bounds[1].length - 1] + 1];
}

const byKind = (kind: SpeechKind) => (kind === 'pensee' ? 'Pensées' : kind === 'citation' ? 'Citation' : 'Paroles');

/** Les voix du chapitre, dans l'ordre où elles se font entendre. */
export function chapterVoices(scenes: ChapterScenes | undefined, verses: ChapterVerse[], versionId: string): Voice[] {
  if (!scenes) return [];
  const texts = new Map(verses.map((v) => [v.number, v.text]));
  const spans: VoiceSpan[] = [];
  let last: VoiceSpan | undefined;
  for (const s of scenes.speech) {
    const bounds = s.at?.[versionId];
    if (bounds === null) continue;
    const [from, to] = typeof s.v === 'number' ? [s.v, s.v] : s.v;
    for (let verse = from; verse <= to; verse++) {
      const text = texts.get(verse);
      if (!text) continue;
      const [start, end] = locate(text, bounds, last?.verse === verse ? last.end : 0);
      last = { verse, start, end, by: s.by, kind: s.kind ?? 'parole' };
      spans.push(last);
    }
  }
  const voices: Voice[] = [];
  for (const id of new Set(spans.flatMap((s) => s.by))) {
    const own = spans.filter((s) => s.by.includes(id));
    const passages: VoicePassage[] = [];
    for (const s of own) {
      const p = passages.at(-1);
      if (p && s.verse <= p.to + 1 && s.kind === p.kind && s.by.join() === p.by.join()) p.to = s.verse;
      else passages.push({ from: s.verse, to: s.verse, by: s.by, kind: s.kind });
    }
    voices.push({ id, spans: own, passages });
  }
  return voices;
}

/** « Paroles de » + nom, avec la contraction française : [« Paroles des », « Scribes »]. */
export function voiceTitle(passage: VoicePassage, versionId: string): [string, string] {
  const kind = byKind(passage.kind);
  const names = passage.by.map((id) => speakerName(id, versionId));
  // Deux groupes : « des scribes et des pharisiens ».
  const full = names.map((n, i) => (i > 0 ? n.replace(/^Les /, 'des ') : n)).join(' et ');
  // Un nom propre au début se garde tel quel ; un nom commun commence par son article.
  const m = full.match(/^(Les |Des |De |Le |La |L'|Une |Un )(.+)$/);
  const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
  if (!m || !SPEAKERS[passage.by[0]]) return [`${kind} ${/^[AEIOUÉÈÊH]/.test(full) ? "d'" : 'de'}`, full];
  const article: Record<string, string> = {
    'Les ': 'des',
    'Des ': 'de',
    'De ': 'de',
    'Le ': 'du',
    'La ': 'de la',
    "L'": "de l'",
    'Un ': "d'un",
    'Une ': "d'une",
  };
  return [`${kind} ${article[m[1]]}`, cap(m[2])];
}

/** Remplace `{jesus}`, `{pierre}`… par les noms de la version lue. */
export function withNames(text: string, versionId: string): string {
  return text.replace(/\{([\w-]+)\}/g, (_, id: string) => speakerName(id, versionId));
}
