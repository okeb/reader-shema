/**
 * Vérification des données chapter-scenes (spec 53) — garde-fou du pipeline des livres.
 *
 * Pour chaque livre relié (SCENE_BOOKS, cf. src/shared/constants/chapter-scenes) :
 *   - le fichier de texte existe pour les trois versions (db de shema_api) ;
 *   - chaque verset référencé par un segment existe dans le texte ;
 *   - chaque ancre `at` se retrouve dans le verset de sa version, avec la normalisation
 *     EXACTE du runtime (apostrophes et espaces, lib/chapter-voices.ts `locate()`) :
 *     une borne `from` morte est une erreur (le repli du runtime surlignerait alors le
 *     verset entier) ; une borne `to` morte est un avertissement (repli : jusqu'au bout) ;
 *   - chaque clé locuteur existe dans SPEAKERS, chaque lieu dans PLACES.
 *
 * Exécution : npx -y tsx scripts/check-chapter-scenes.ts — sort 1 si erreur.
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BIBLE_BOOKS } from '../src/shared/constants/bible-books';
import { PLACES } from '../src/shared/constants/places';
import { SPEAKERS } from '../src/shared/constants/chapter-scenes/speakers';
import { loadScenes, SCENE_BOOKS } from '../src/shared/constants/chapter-scenes';

const __dirname = dirname(fileURLToPath(import.meta.url));
const TEXT_DIR = join(__dirname, '..', '..', 'shema_api', 'db', 'texts');
const VERSIONS = ['bym', 'lsg', 'darby'] as const;

const errors: string[] = [];
const warnings: string[] = [];

/** Reproduction exacte de la normalisation du runtime (chapter-voices.ts). */
function normalize(text: string): string {
  let plain = '';
  for (let i = 0; i < text.length; i++) {
    let ch = text[i];
    if (ch === '’') ch = "'";
    if (/\s/.test(ch)) {
      if (plain === '' || plain.endsWith(' ')) continue;
      ch = ' ';
    }
    plain += ch;
  }
  return plain;
}

const textFiles = new Map<string, Record<string, string>>();
function versesOf(version: string, osis: string): Record<string, string> | undefined {
  const key = `${version}/${osis}`;
  let verses = textFiles.get(key);
  if (!verses) {
    const file = join(TEXT_DIR, version, `${osis}.json`);
    if (!existsSync(file)) return undefined;
    verses = JSON.parse(readFileSync(file, 'utf8')) as Record<string, string>;
    textFiles.set(key, verses);
  }
  return verses;
}

async function checkBook(bookId: string): Promise<number> {
  const book = BIBLE_BOOKS.find((b) => b.id === bookId);
  if (!book) {
    errors.push(`${bookId} : id absent de BIBLE_BOOKS`);
    return 0;
  }
  const data = await loadScenes(bookId);
  if (!data) {
    errors.push(`${bookId} : loadScenes a renvoyé null`);
    return 0;
  }
  const scenes = data.chapters;
  // Chargement des textes des trois versions.
  const texts = new Map<string, Record<string, string> | undefined>();
  for (const ver of VERSIONS) texts.set(ver, versesOf(ver, book.osis));
  for (const [ver, verses] of texts) {
    if (!verses) errors.push(`${bookId} : texte absent pour ${ver} (${book.osis}.json dans ${TEXT_DIR})`);
  }

  let segments = 0;
  for (const [chapNum, chapter] of Object.entries(scenes)) {
    for (const [id] of chapter.places) {
      if (!PLACES[id]) errors.push(`${bookId} chap. ${chapNum} : lieu inconnu « ${id} »`);
    }
    for (const s of chapter.speech) {
      segments += 1;
      for (const by of s.by) {
        if (!SPEAKERS[by]) errors.push(`${bookId} chap. ${chapNum} : locuteur inconnu « ${by} »`);
      }
    }
  }

  for (const [chapNum, chapter] of Object.entries(scenes)) {
    for (const s of chapter.speech) {
      if (s.by.some((b) => !SPEAKERS[b])) continue; // déjà signalé
      const [from, to] = typeof s.v === 'number' ? [s.v, s.v] : s.v;
      const label = `${book.name} ${chapNum}:${from === to ? from : `${from}-${to}`}`;
      for (const ver of VERSIONS) {
        const verses = texts.get(ver);
        if (!verses) continue;
        for (let v = from; v <= to; v++) {
          const key = `${book.abbr}${chapNum}:${v}`;
          const text = verses[key];
          if (text === undefined) {
            errors.push(`${label} : verset absent du texte ${ver} — clé « ${key} »`);
            continue;
          }
          const bounds = s.at?.[ver];
          if (bounds === undefined || bounds === null) continue; // verset entier, ou parole absente de cette version
          const plain = normalize(text);
          const a = plain.indexOf(bounds[0]);
          if (a < 0) {
            errors.push(`${label} : ancre de début introuvable dans ${ver} : « ${bounds[0]} »`);
            continue;
          }
          if (!bounds[1]) continue;
          const b = plain.indexOf(bounds[1], a);
          if (b < 0) {
            warnings.push(`${label} : borne de fin introuvable dans ${ver} : « ${bounds[1]} » (repli du runtime : jusqu'au bout du verset)`);
            // Le motif « bornes-suffixe » (même phrase répétée dans le verset) est voulu :
            // l'avertissement ne porte que sur une borne qui coupe le début sans atteindre son bout.
          } else if (b + bounds[1].length < a + bounds[0].length) {
            warnings.push(`${label} : borne de fin coupe l'ancre de début dans ${ver} : « ${bounds[1]} »`);
          }
        }
      }
    }
  }

  // Les sources (spec 53) : un renvoi interne vérifié dans les trois textes, ou un lien https.
  for (const s of data.sources ?? []) {
    if (!s.ref && !s.href) {
      errors.push(`${bookId} : source sans cible — « ${s.label} »`);
      continue;
    }
    if (s.ref && s.href) {
      errors.push(`${bookId} : source avec renvoi et lien à la fois — « ${s.label} »`);
      continue;
    }
    if (s.href && !s.href.startsWith('https://')) {
      errors.push(`${bookId} : lien non https — « ${s.label} »`);
    }
    if (s.ref) {
      const ref = s.ref;
      const target = BIBLE_BOOKS.find((b) => b.id === ref.bookId);
      if (!target) {
        errors.push(`${bookId} : renvoi vers un livre inconnu « ${ref.bookId} » — « ${s.label} »`);
      } else {
        const key = `${target.abbr}${ref.chapter}:${ref.verse}`;
        for (const ver of VERSIONS) {
          // Attention : le texte du livre CIBLE (pas celui du livre relié).
          const verses = versesOf(ver, target.osis);
          if (verses && verses[key] === undefined) {
            errors.push(`${bookId} : renvoi introuvable dans ${ver} — « ${s.label} » (${key})`);
          }
        }
      }
    }
  }

  const placeCount = Object.values(scenes).reduce((n, c) => n + c.places.length, 0);
  const sceneCount = Object.values(scenes).reduce((n, c) => n + c.scenes.length, 0);
  const sourceCount = data.sources?.length ?? 0;
  const label =
    `${book.name} : ${Object.keys(scenes).length} chapitres · ` +
    `${segments} segments · ${placeCount} lieux · ${sceneCount} scènes · ${sourceCount} source${sourceCount > 1 ? 's' : ''}`;
  console.log(errors.length === 0 ? `  ✓ ${label}` : `  ✗ ${label}`);
  return segments;
}

let total = 0;
for (const bookId of SCENE_BOOKS) total += await checkBook(bookId);

if (errors.length > 0 || warnings.length > 0) {
  console.log('');
  for (const e of errors) console.error(`✗ ${e}`);
  for (const w of warnings) console.warn(`⚠ ${w}`);
}
if (errors.length > 0) {
  console.error(`${SCENE_BOOKS.length} livres, ${total} segments — ${errors.length} erreur(s), sortie 1`);
  process.exit(1);
}
console.log(`${SCENE_BOOKS.length} livres, ${total} segments — vérifiés, 0 erreur, ${warnings.length} avertissement(s)`);
