# Spec 40 — Révisions du texte (journal des versets modifiés)

> **Statut** : ✅ Implémenté · **Priorité** : Moyenne · **Effort** : S–M · **Dépendances** : endpoint `/changes/{version}` (shema-api, journal des révisions)

## 1. Objectif
La Bible de Yéhoshoua ha Mashiah (BYM) est révisée en continu par ses traducteurs ; le lecteur
reprend ces révisions chaque semaine. Rien ne le signalait : un lecteur qui retrouve un verset
formulé autrement ne sait pas si c'est voulu. Une page publique « Révisions du texte » liste,
mise à jour par mise à jour, les versets dont le texte a changé, avec l'avant/après.

## 2. Valeur utilisateur
- **Confiance** : le texte évolue de façon transparente et traçable.
- **Étude** : voir précisément ce qui a changé (mot ajouté, reformulation, ponctuation).
- **Mémorisation** : celui qui a appris un verset sait qu'il a été retouché.

## 3. Périmètre
- **Inclus** : page `/revisions` (FR) / `/text-revisions` (EN) ; liste des mises à jour (la plus
  récente en premier), répartition par livre, versets chargés à la demande par livre, diff mot à
  mot, lien vers le verset dans le lecteur, filtre « masquer les retouches de ponctuation » ;
  lien depuis le footer (liens informationnels), la page Nouveautés et le sitemap.
- **Exclu** (itérations suivantes) : repère « révisé récemment » sur les versets pendant la
  lecture (point 3 du plan) ; notification « depuis ta dernière visite » ; autres versions que
  la BYM (seule version révisée en continu).

## 4. Spécification fonctionnelle
- Source : l'API publie un journal par version (`bym`) : lots datés
  `{date, count, kinds{texte, ponctuation, ajout, retrait}, books[{osis, abbr, count}]}`, puis,
  par lot et par livre, les versets `{ref, chapter, verse, kind, before, after, diff}`.
  `diff` = suite d'opérations `["=", texte]` (commun), `["-", texte]` (retiré), `["+", texte]`
  (ajouté) au grain du mot.
- Les lots sont affichés du plus récent au plus ancien. Le plus récent est déplié ; les autres
  sont repliés (résumé seul).
- Dans un lot, chaque livre est une ligne repliable « Genèse · 98 versets ». Les versets d'un
  livre ne sont chargés qu'à l'ouverture. Un lot de 30 versets ou moins ouvre tous ses livres.
- Rendu d'un verset :
  - en-tête : référence (« Genèse 1:2 ») cliquable → lecteur sur le verset, version BYM
    (`/read?livre=genese&chap=1&v=2&version=bym`) ; pastille « Ponctuation » si `kind = ponctuation`.
  - corps : diff en ligne (retiré barré, ajouté surligné) ; si la réécriture est lourde (plus
    de 60 % des caractères changent), deux blocs « Avant » / « Après » plus lisibles.
  - `ajout` : seulement « Après » ; `retrait` : seulement « Avant ».
- Filtre « Masquer les retouches de ponctuation » (défaut : décoché), non persisté. Il masque
  les versets `ponctuation` ; si un livre n'a plus rien à montrer, un message l'indique.
- Endpoint absent (404) ou en erreur → message neutre, pas d'écran cassé. Journal vide →
  « Aucune révision publiée pour le moment. »

## 5. UI / UX
### 5.1 Emplacement & déclencheurs
Page informationnelle (gabarit `InfoPage`) ; liens : footer (« Révisions du texte »), page
Nouveautés (encart en tête), sitemap.

### 5.2 Disposition (wireframe)
```
Révisions du texte
<intro : la BYM est révisée par ses traducteurs ; le lecteur reprend chaque semaine…>
[ ] Masquer les retouches de ponctuation

5 décembre 2026                                  ▾
1 305 versets révisés · dont 16 retouches de ponctuation
  ▸ Genèse ................................. 98
  ▾ Exode .................................. 41
      Exode 1:7                      ↗
      Et les enfants d'Israël ~~furent~~ [devinrent] féconds…
  …
6 décembre 2026 (replié)                         ▸
```

### 5.3 États & interactions
Chargement (squelettes discrets), erreur, vide ; `details/summary` natif pour lots et livres
(clavier + lecteurs d'écran sans JS supplémentaire).

### 5.4 Responsive
Colonne de lecture `68ch` ; le diff passe à la ligne naturellement ; blocs Avant/Après empilés.

### 5.5 Thème clair/sombre & accessibilité
`<del>`/`<ins>` sémantiques + libellés masqués « retiré : » / « ajouté : » ; contrastes via
tokens (`destructive`, `primary`) ; pas d'information portée par la couleur seule (barré +
souligné).

### 5.6 Micro-copy (FR)
- Titre : « Révisions du texte »
- Intro : « La Bible de Yéhoshoua ha Mashiah est révisée régulièrement par ses traducteurs. Le
  lecteur reprend ces révisions chaque semaine : voici, mise à jour par mise à jour, les versets
  dont le texte a changé. »
- « N versets révisés », « dont N retouches de ponctuation », « Ponctuation », « Avant »,
  « Après », « Masquer les retouches de ponctuation », « Lire ce verset ».

## 6. Spécification technique
### 6.1 Fichiers (nouveaux / modifiés)
- Domain : `entities/text-revision.entity.ts` ; `use-cases/bible/get-text-revisions*.query.interface.ts` ;
  `repositories/bible.repository.ts` (+ `getTextRevisions`, `getTextRevisionBook`) ;
  `services/text-revision.service.ts` (pur : réécriture lourde, texte avant/après depuis le diff).
- Application : queries, handlers, factories, enregistrement dans `cqrs-container.ts`.
- Infrastructure : `api/bible-api.ts` (normalisation tolérante), `bible.repository.impl.ts`.
- Presentation : `hooks/use-text-revisions.ts` ; `molecules/m-revision-diff.tsx` ;
  `organisms/o-text-revisions.tsx` ; page `app/[locale]/(info)/revisions/page.tsx`.
- Routage : `i18n/routing.ts` (`/revisions`), `INFO_LINKS` (footer + sitemap), encart Nouveautés.

### 6.2 Données & persistance
Aucune persistance. React Query, `staleTime` 1 h (le journal ne change qu'au déploiement de l'API).

### 6.3 API / contraintes
- `GET /changes/{version}` → `{version, batches[]}` (version sans journal → `batches: []`).
- `GET /changes/{version}/{date}/{osis}` → `{version, date, osis, abbr, verses[]}`.
- Best-effort : 404 → journal vide ; la page reste utilisable.

## 7. Critères d'acceptation
- [x] `/fr/revisions` liste les lots du plus récent au plus ancien, avec compteurs par livre.
- [x] Ouvrir un livre charge et affiche ses versets avec le diff mot à mot.
- [x] Une réécriture lourde s'affiche en blocs Avant / Après.
- [x] La référence ouvre le lecteur sur le verset en BYM.
- [x] Le filtre masque les retouches de ponctuation.
- [x] API absente → message neutre, aucune erreur console bloquante.
- [x] Lien « Révisions du texte » dans le footer et dans le sitemap ; encart sur Nouveautés.
- [x] `tsc`, `lint`, `arch:check` (aucune nouvelle violation), `changelog:check` OK.

## 8. Risques & questions ouvertes
- Le grain est la mise à jour hebdomadaire du lecteur, pas chaque modification des traducteurs ;
  la source ne documente pas le « pourquoi » d'une révision.
- Volume : un gros lot (1 305 versets) reste léger grâce au chargement par livre.
- Point 3 (repère dans le lecteur) réutilisera `getTextRevisionBook` filtré par chapitre.
