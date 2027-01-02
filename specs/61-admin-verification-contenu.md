# Spec 61 — Administration : vérifier le contenu éditorial

> **Statut** : Proposé · **Priorité** : 🟠 Moyenne · **Effort** : L · **Dépendances** : [spec 22](22-compte-sync-admin.md) §4.5 (phase 3, administration), [spec 26](26-self-hosted-better-auth.md) (Better Auth), [spec 53](53-mobile-infos-chapitre.md) (scènes, personnages, lieux), [spec 54](54-mobile-question-a-reperer.md) et [spec 19](19-bible-quiz.md) (jeu), [spec 57](57-mobile-choix-version.md) (couvertures), [spec 18](18-doodles.md) (doodles)
>
> Phase 1 de l'administration prévue par la spec 22. Décision d'Oliver (2027-01-01) : **vérifier d'abord**, modifier plus tard. Plus tard, la modification passera par un brouillon en base, puis une publication vers le dépôt (modèle B de la spec 22). L'admin sert à Oliver **et à des relecteurs**, et couvre **tout** le contenu éditorial.

## 1. Objectif

Donner à l'équipe une page `/admin` qui montre tout le contenu éditorial du lecteur. Pour chaque élément, on voit ce qui est couvert, un aperçu, les erreurs détectées, et qui l'a relu. Une relecture se périme dès que le contenu change.

## 2. Valeur utilisateur

Aujourd'hui, le contenu éditorial est écrit dans le code (`src/shared/constants/`). Beaucoup de fichiers disent « à relire par une personne », mais rien ne garde la trace de ce qui a été relu, par qui, ni de ce qui a changé depuis. Vérifier demande d'ouvrir le code ou de passer par l'agent.

Avec l'admin :
- un relecteur sans accès au code lit chaque question, scène ou fiche dans son contexte, avec les versets des trois versions à côté ;
- les erreurs mécaniques (réponse absente des choix, verset inexistant, ancre introuvable, image manquante) remontent d'elles-mêmes, au lieu d'être découvertes par un lecteur ;
- on sait à tout moment ce qui reste à relire, et ce qui a bougé depuis la dernière relecture.

Le lecteur ne change pas : il continue à lire les constantes du code, sans dépendre de la base.

## 3. Périmètre

- **Inclus** :
  - l'accès réservé à l'équipe, avec deux rôles : administrateur et relecteur ;
  - un registre qui lit tout le contenu éditorial du code, famille par famille ;
  - des contrôles automatiques pour chaque famille ;
  - les pages de l'admin : tableau de bord, liste d'une famille, fiche d'un élément, équipe ;
  - le statut de relecture (« Relu », « À corriger »), avec commentaire, historique et péremption quand le contenu change.
- **Exclu** (phase 2, spec suivante) :
  - modifier le contenu depuis l'admin (brouillon en base, puis publication vers le dépôt) ;
  - envoyer des images (couvertures, logos) ;
  - toute notification (e-mail à un relecteur, etc.).
- **Jamais** : l'admin ne lit aucune donnée des lecteurs (notes, surlignages, études, historique, table `user_sync`). Il ne montre aucune statistique d'usage : c'est la doctrine 00 et la spec 22 §4.4.

## 4. Spécification fonctionnelle

### 4.1 Accès et rôles

| Rôle | Peut |
|---|---|
| **Administrateur** | tout voir, relire, gérer l'équipe |
| **Relecteur** | tout voir, relire |
| Tout autre compte, ou visiteur | rien : `/admin` répond 404 |

- **Premier accès.** Les comptes dont l'e-mail figure dans la variable serveur `ADMIN_EMAILS` (liste séparée par des virgules) sont administrateurs d'office. Aucun administrateur n'a besoin d'être créé en base, et aucun ne peut être retiré depuis l'interface.
- **Relecteurs.** Un administrateur ajoute un relecteur par l'e-mail d'un **compte qui existe déjà**. Si aucun compte n'a cet e-mail, il voit : « Aucun compte avec cet e-mail. La personne doit d'abord créer un compte sur le lecteur. » Un administrateur peut aussi nommer un autre administrateur, ou retirer un membre.
- **Protection.** Sans cookie de session, `proxy.ts` renvoie déjà `/admin` vers `/`. Le serveur revérifie ensuite la session et le rôle **à chaque page et à chaque action**. Pour qui n'est pas membre de l'équipe, la page répond par un 404 (`notFound()`) : l'admin ne signale pas son existence.
- `/admin` n'est lié nulle part dans le lecteur. Il est exclu de `robots.txt` et du sitemap, et ses pages portent `noindex`.

### 4.2 Familles de contenu

Le registre transforme chaque famille en éléments qui ont tous la même forme : une famille, une clé stable, un libellé, un emplacement (livre et chapitre, s'il y a lieu), les données, une empreinte et des problèmes.

| Famille | Clé d'un élément | Sources |
|---|---|---|
| **Jeu** | `genese:2` | `QUIZZES` (`quiz.ts`), `FIND_QUESTIONS` (`quiz-find.ts`), `USUAL_TEXTS` (`quiz-usual.ts`), réunis par clé |
| **Versions** | `bym` | `BIBLE_VERSIONS`, `getVersionImage` (`public/versions/`) |
| **Livres** | `genese` | `BIBLE_BOOKS`, `BOOK_SECTIONS` |
| **Scènes** | `marc:3` | `SCENE_BOOKS`, `loadScenes` (`chapter-scenes/*`), y compris les sources d'un livre |
| **Personnages** | `jesus` | `SPEAKERS` |
| **Lieux** | id du lieu | `PLACES`, `MAP_POINTS` (`places-geo.ts`) |
| **Doodles** | `pessah` | `DOODLES` |
| **Textes du site** | `site`, `editor`, `host`, `credits`… | `legal.ts` (mentions, hébergeurs, crédits) |
| **Logos** | clé du logo | `BRAND_ICONS` (`public/logo/`) |
| **Nouveautés** | `changelog` | `CHANGELOG.md` |

Une famille ajoutée plus tard se branche en écrivant un seul adaptateur ; le reste de l'admin ne change pas.

### 4.3 Contrôles

Un problème est une **erreur** (le lecteur affichera quelque chose de faux ou de cassé) ou un **avertissement** (une règle éditoriale à vérifier à l'œil).

- **Jeu**
  - Erreur : la réponse (`answer`) n'est pas un id de `choices` ; `order` ou `multiple` dont la réponse n'est pas un tableau d'ids connus ; `verseRef` qui pointe vers un livre ou un chapitre inexistant ; `FIND` dont `showAt` n'est pas dans `answerVerses` ; `USUAL_TEXTS` ou `FIND` sans quiz de même clé ; deux quiz pour le même chapitre.
  - Avertissement : une piste `near` placée sur un verset-réponse ; un nom de `SPEAKERS` (usuel ou BYM) cité dans un indice, une piste ou un titre de `FIND`, alors que la règle interdit les noms propres ; un quiz sans texte usuel alors que son texte contient un nom qui diffère entre les versions.
- **Versions**
  - Erreur : `id` en double ; champ `label`, `shortLabel`, `copyright` ou `source` vide.
  - Avertissement : pas de couverture ; `about` vide ; version `comingSoon` (simplement signalée).
- **Livres**
  - Erreur : le total n'est pas 66 ; `id` ou `osis` en double ; nombre de chapitres ≤ 0 ; section inconnue.
- **Scènes**
  - Erreur : clé de personnage absente de `SPEAKERS` ; lieu absent de `PLACES` ; verset inexistant dans le chapitre ; borne `from` introuvable dans le verset de sa version.
  - Avertissement : borne `to` introuvable (le lecteur surligne alors jusqu'à la fin du verset).
  - Ces règles sont **exactement** celles de `scripts/check-chapter-scenes.ts` (§6.3).
- **Personnages**
  - Avertissement : personnage utilisé dans aucune scène.
- **Lieux**
  - Erreur : lieu cité dans une scène mais absent de `PLACES`.
  - Avertissement : pas de point sur la carte (`MAP_POINTS`) ; moins de deux liens, ou plus de trois ; lieu utilisé dans aucune scène.
- **Doodles**
  - Erreur : verset lié (`bookId`, `chapter`) inexistant ; créneau impossible (jour ou mois hors limites).
  - Avertissement : occasion sans dessin (`art`) : elle ne s'affiche jamais, par choix de la spec 18.
- **Logos**
  - Erreur : fichier absent de `public/logo/`.
- **Nouveautés**
  - Résultat de `changelog:check` : erreur si le contrôle échoue. On y lit aussi la section `[Unreleased]`.
- **Textes du site**
  - Aucun contrôle automatique : relecture seulement.

### 4.4 Statut de relecture

- **Empreinte.** Chaque élément a une empreinte : le sha-256 de ses données, sérialisées en JSON aux clés triées. La même donnée donne toujours la même empreinte, quel que soit l'ordre des clés dans le code.
- **Relire.** Un membre de l'équipe marque un élément « Relu » ou « À corriger », avec un commentaire facultatif pour « Relu » et **obligatoire** pour « À corriger ». L'action enregistre l'empreinte du moment, calculée **par le serveur** (jamais celle envoyée par le navigateur).
- **État affiché**, d'après la dernière relecture de l'élément :

| État | Condition |
|---|---|
| **Non relu** | aucune relecture |
| **Relu** | dernière relecture « Relu », et empreinte inchangée |
| **À corriger** | dernière relecture « À corriger », et empreinte inchangée |
| **Modifié depuis la relecture** | empreinte actuelle différente de celle de la dernière relecture, quel qu'en soit le statut |

- **Historique.** Les relectures ne sont jamais modifiées ni supprimées : chaque action ajoute une ligne (qui, quand, statut, commentaire, empreinte). La fiche montre tout l'historique, la plus récente en premier.
- **Plusieurs relecteurs.** Seule la dernière relecture compte pour l'état. Les précédentes restent visibles dans l'historique.
- **Élément disparu.** Si un élément relu n'existe plus dans le code (clé retirée), ses relectures restent en base mais ne s'affichent nulle part. Elles réapparaissent si la clé revient.

### 4.5 Cas limites

- **Base non configurée** (`DATABASE_URL` absent en local) : l'admin répond 404 comme pour un visiteur.
- **API des textes injoignable** : la fiche d'une scène affiche « Textes indisponibles : les ancres n'ont pas pu être vérifiées. » Les autres contrôles restent affichés, et la relecture reste possible.
- **Membre retiré pendant sa session** : sa prochaine page ou action répond 404, et rien n'est enregistré.

## 5. UI / UX

### 5.1 Emplacement & déclencheurs

- Routes, toutes sous la locale :
  - `/admin` : tableau de bord ;
  - `/admin/[famille]` : liste d'une famille (`jeu`, `versions`, `livres`, `scenes`, `personnages`, `lieux`, `doodles`, `site`, `logos`, `nouveautes`) ;
  - `/admin/[famille]/[cle]` : fiche d'un élément ;
  - `/admin/equipe` : administrateurs seulement.
- On entre dans l'admin par l'URL ; aucun lien depuis le lecteur.

### 5.2 Disposition (wireframe)

```text
TABLEAU DE BORD (/admin)
+----------------+---------------------------------------------------------+
| ShemaBible     |  À relire                                               |
| Admin          |                                                         |
|                |  Jeu           128   ✓ 40   ! 3   ~ 5   ⚠ 2 erreurs      |
| Tableau de bord|  ─────────────────────────────────────────────────────  |
| Jeu            |  Scènes         86   ✓ 12   ! 0   ~ 1   ⚠ 0              |
| Versions       |  ─────────────────────────────────────────────────────  |
| Livres         |  Versions        5   ✓ 3    ! 0   ~ 0   ⚠ 0              |
| Scènes         |  …                                                      |
| Personnages    |                                                         |
| Lieux          |  Couverture par livre                                   |
| Doodles        |  Genèse   ■■■■□□□□□□□□□□□□□□□□□□□□□  jeu 4/50           |
| Textes du site |  Marc     ■■■■■■■■■■■■■■■■  scènes 16/16, jeu 6/16        |
| Logos          |  …                                                      |
| Nouveautés     |                                                         |
| ────────       |                                                         |
| Équipe         |                                                         |
+----------------+---------------------------------------------------------+
✓ relu · ! à corriger · ~ modifié depuis la relecture

FICHE D'UN ÉLÉMENT (/admin/jeu/genese:2)
+---------------------------------------------------------------------------+
| ← Jeu          Genèse 2 · Quel était le fruit défendu ?      [Non relu]   |
|                                                                           |
| Aperçu                                  | Versets cités                   |
|  (carte du quiz, comme dans le lecteur) |  BYM   Ge 2:16-17  …            |
|  (question à repérer : indice, pistes)  |  LSG   Ge 2:16-17  …            |
|                                         |  Darby Ge 2:16-17  …            |
| Problèmes                               |                                 |
|  ⚠ Avertissement : « Adam » cité dans   | Ouvrir dans le lecteur ↗        |
|    une piste                            |                                 |
|                                         |                                 |
| Données brutes ▸                        |                                 |
| ───────────────────────────────────────────────────────────────────────── |
| Commentaire  [_____________________________________________]              |
| ( Relu )  ( À corriger )                                                  |
|                                                                           |
| Historique                                                                |
|  1 janv. 2027 · Oliver · Relu · « ok »                     a3f9…          |
+---------------------------------------------------------------------------+
```

### 5.3 États & interactions

- **Tableau de bord.** Une ligne par famille : nombre d'éléments, relus, à corriger, modifiés depuis la relecture, et nombre d'erreurs. Cliquer une ligne ouvre la liste. Sous les familles, la couverture par livre : pour chacun des 66 livres, les chapitres qui ont un quiz, et ceux qui ont des scènes.
- **Liste.** Une ligne par élément : libellé, emplacement, état, pastille d'erreurs ou d'avertissements. Filtres : état, livre, « avec erreurs », « avec avertissements ». Les filtres vivent dans l'URL (`?etat=a-corriger&livre=marc`), pour qu'on puisse partager un lien. Tri par défaut : ordre canonique des livres, puis chapitre.
- **Fiche.**
  - **Aperçu** avec les vrais composants du lecteur, quand c'est possible : carte du quiz et question à repérer ; couverture et présentation de la version (feuille de la spec 57) ; panneau des scènes (spec 53) ; fiche d'un lieu ; dessin d'un doodle. Sinon, un rendu simple des champs.
  - **Versets cités** dans les trois versions, récupérés par l'API.
  - **Problèmes**, les erreurs en premier.
  - **Données brutes**, repliées par défaut.
  - **Ouvrir dans le lecteur**, pour les éléments rattachés à un chapitre.
  - **Relecture** : commentaire, boutons, historique.
  - Après l'enregistrement, l'état et l'historique se mettent à jour sur place, avec un message « Relecture enregistrée ».
  - Au clavier : `R` pour « Relu », `C` pour « À corriger », `J` et `K` pour l'élément suivant et précédent de la liste filtrée. Pendant la saisie d'un commentaire, ces raccourcis sont désactivés.
- **Équipe.** La liste des membres (e-mail, rôle, ajouté par, date). Les administrateurs venant de `ADMIN_EMAILS` portent la mention « Défini dans la configuration » et n'ont pas de bouton « Retirer ». Un champ e-mail, un choix de rôle, et le bouton « Ajouter ».

### 5.4 Responsive

- Conçu d'abord pour l'ordinateur (≥ 1024 px) : colonne de navigation à gauche, fiche sur deux colonnes.
- Sur tablette, la fiche passe sur une seule colonne.
- Sur téléphone (sous `md`), la navigation devient une feuille qui s'ouvre d'un bouton. Elle suit les règles du dock (surface sombre, coins de 22 px, actif en `bg-primary/10` et texte orange). Les boutons « Relu » et « À corriger » restent accessibles en bas de l'écran.

### 5.5 Thème clair/sombre & accessibilité

- Mêmes jetons que le lecteur, en clair et en sombre. Pas de bordure autour des blocs, seulement des filets entre les lignes. Échelle de texte sobre : titres 18 px en serif, lignes 14–15 px, libellés 13 px.
- L'état ne se lit jamais par la seule couleur : chaque pastille a un symbole et un libellé (`✓ Relu`, `! À corriger`, `~ Modifié`).
- Les tableaux sont de vrais tableaux (`<table>`, en-têtes), et les filtres des contrôles étiquetés. Cibles d'au moins 44 px au toucher.

### 5.6 Micro-copy (FR)

- Titres : « Tableau de bord », « À relire », « Couverture par livre », « Problèmes », « Versets cités », « Données brutes », « Historique », « Équipe ».
- États : « Non relu », « Relu », « À corriger », « Modifié depuis la relecture ».
- Boutons : « Relu », « À corriger », « Ouvrir dans le lecteur », « Ajouter », « Retirer ».
- Messages :
  - « Relecture enregistrée. »
  - « Un commentaire est nécessaire pour « À corriger ». »
  - « Aucun compte avec cet e-mail. La personne doit d'abord créer un compte sur le lecteur. »
  - « Textes indisponibles : les ancres n'ont pas pu être vérifiées. »
  - « Défini dans la configuration. »
  - Liste vide : « Rien ne correspond à ces filtres. »

## 6. Spécification technique

### 6.1 Fichiers (nouveaux / modifiés)

On suit la clean architecture (vérifiée par `pnpm arch:check`) : le domaine est pur, les adaptateurs et contrôles vivent dans l'application, le SQL dans l'infrastructure.

- **Nouveaux**
  - `db/migrations/004_admin.sql` : tables `team_member` et `content_review` (§6.2).
  - `src/domain/entities/content-item.ts` : types `ContentFamily`, `ContentItem`, `ContentIssue`, `ContentReview`, `ReviewState` ; fonction pure `reviewState(item, lastReview)`.
  - `src/domain/services/content-hash.ts` : sérialisation JSON aux clés triées, et sha-256 (Web Crypto, disponible côté Node comme côté navigateur).
  - `src/domain/services/scene-anchors.ts` : `normalize()` et `checkChapterScenes(scenes, textsByVersion)`, purs (§6.3).
  - `src/domain/repositories/content-review.repository.ts`, `team.repository.ts` : interfaces.
  - `src/application/queries/admin/` : un adaptateur par famille (`game.ts`, `versions.ts`, `books.ts`, `scenes.ts`, `speakers.ts`, `places.ts`, `doodles.ts`, `site.ts`, `logos.ts`, `changelog.ts`), plus `registry.ts` qui les réunit, et les requêtes `getDashboard`, `listFamily`, `getItem`.
  - `src/application/commands/admin/` : `recordReview`, `addTeamMember`, `removeTeamMember`.
  - `src/infrastructure/repositories/content-review.repository.impl.ts`, `team.repository.impl.ts` : SQL via `neon-client.ts`.
  - `app/[locale]/admin/layout.tsx` (garde de rôle, navigation, `noindex`), `page.tsx`, `[family]/page.tsx`, `[family]/[key]/page.tsx`, `equipe/page.tsx`, `actions.ts` (server actions).
  - Composants de l'admin sous `src/presentation/components/` (préfixes atomic design ; `o-admin-*` pour les organismes).
- **Modifiés**
  - `src/infrastructure/auth/auth-guard.ts` : ajouter `requireTeamMember(minRole?)` à côté de `requireUser()`. Il renvoie `{ ok: true, userId, role }`, ou `{ ok: false }` avec un 404. Sert aux pages, aux actions, et aux routes d'API éventuelles.
  - `src/infrastructure/di/container.ts` : câblage des deux dépôts.
  - `env.mjs` : variable serveur facultative `ADMIN_EMAILS`.
  - `scripts/check-chapter-scenes.ts` : réécrit autour de `checkChapterScenes` ; lecture des fichiers de `../shema_api` inchangée.
  - `app/robots.ts` : `disallow: '/admin'`.
  - `specs/22-compte-sync-admin.md` §4.5 et §9 : « Modèle B retenu ; phase 1 = spec 61 ».

### 6.2 Données & persistance

```sql
CREATE TABLE IF NOT EXISTS team_member (
  user_id   TEXT PRIMARY KEY REFERENCES "user"(id) ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('admin', 'relecteur')),
  added_by  TEXT NOT NULL,
  added_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_review (
  id            BIGSERIAL PRIMARY KEY,
  family        TEXT NOT NULL,
  item_key      TEXT NOT NULL,
  content_hash  TEXT NOT NULL,
  status        TEXT NOT NULL CHECK (status IN ('relu', 'a_corriger')),
  comment       TEXT,
  reviewer_id   TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS content_review_item_idx
  ON content_review (family, item_key, created_at DESC);
```

- `content_review` ne reçoit que des ajouts : ni `UPDATE`, ni `DELETE` dans le code.
- `reviewer_id` n'a volontairement pas de clé étrangère : l'historique survit à la suppression d'un compte. Son e-mail s'affiche alors « Compte supprimé ».
- La migration est **additive**. Elle se joue à la main (console Neon ou `psql "$DATABASE_URL" -f db/migrations/004_admin.sql`), d'abord sur une branche Neon, puis sur la production **avant** le déploiement.
- Le tableau de bord lit la dernière relecture de chaque élément en **une seule requête** (`DISTINCT ON (family, item_key) … ORDER BY family, item_key, created_at DESC`), puis la croise en mémoire avec le registre.
- Les adaptateurs s'exécutent côté serveur, à la demande. Aucune donnée du registre n'est écrite en base.

### 6.3 API / contraintes

- **Rendu.** Les pages de l'admin sont dynamiques (session, base) et rendues côté serveur. Elles importent les constantes directement : les données de l'admin sont celles du déploiement en cours, donc exactement ce que voient les lecteurs.
- **Actions.** Les écritures passent par des server actions. Chacune rappelle `requireTeamMember` (ou `requireTeamMember('admin')` pour l'équipe), relit l'élément dans le registre, recalcule l'empreinte côté serveur, puis écrit. Une clé inconnue est refusée.
- **Ancres des scènes.** Le cœur de `scripts/check-chapter-scenes.ts` devient une fonction pure, `checkChapterScenes(scenes, textsByVersion)`, qui renvoie des erreurs et des avertissements. Elle reprend la normalisation du lecteur (`src/presentation/lib/chapter-voices.ts`, apostrophes et espaces). La normalisation passe dans le domaine pour être partagée : le lecteur, le script et l'admin l'importent au même endroit, et elle ne peut plus diverger.
  - Le script lui fournit les fichiers de `../shema_api/db/texts`. Sa sortie doit être **identique** à la sortie actuelle.
  - L'admin lui fournit les textes de l'API (`src/infrastructure/api/bible-api.ts`) pour les trois versions, à l'ouverture d'une fiche de scène : les fichiers de `shema_api` ne sont pas déployés avec le lecteur. Dans la liste et le tableau de bord, les ancres ne sont pas vérifiées (trop d'appels) : elles s'affichent « à vérifier dans la fiche ».
- **Nouveautés.** Le contrôle reprend les règles de `.claude/skills/changelog-check/check-changelog.mjs`, importées comme module si le script s'y prête ; sinon l'admin se contente d'afficher la section `[Unreleased]` et l'élément n'a pas de contrôle automatique. Aucune commande n'est lancée depuis le serveur.
- **Sécurité.**
  - Aucune route de l'admin n'accède à `user_sync` ni à `user_data`.
  - L'admin ne montre jamais l'e-mail d'un lecteur : seulement ceux des membres de l'équipe.
  - `ADMIN_EMAILS` se compare en minuscules, espaces retirés.
- **Performances.** Tout le registre tient en mémoire (quelques milliers d'éléments au plus). Les scènes se chargent par livre via `loadScenes`, au moment où on en a besoin.

## 7. Critères d'acceptation

- [ ] Sans session, `/admin` renvoie vers `/`. Avec une session hors de l'équipe, toutes les pages de l'admin répondent 404, et les actions sont refusées.
- [ ] Un compte de `ADMIN_EMAILS` entre dans l'admin sans rien en base, et voit « Équipe ».
- [ ] Un relecteur ajouté voit tout et peut relire ; `/admin/equipe` lui répond 404.
- [ ] Ajouter un e-mail sans compte affiche le message prévu et n'écrit rien.
- [ ] Le tableau de bord compte, pour chaque famille, autant d'éléments que les constantes (66 livres, une entrée par quiz, par chapitre de scènes, par version…).
- [ ] La couverture par livre montre les chapitres avec quiz et avec scènes.
- [ ] Chaque contrôle du §4.3 a un test avec un cas fautif fabriqué, et ne signale rien sur un cas correct.
- [ ] L'empreinte ne dépend pas de l'ordre des clés.
- [ ] Marquer un élément « Relu » l'affiche « Relu ». Changer ses données dans le code l'affiche « Modifié depuis la relecture ». Le remettre comme avant le raffiche « Relu ».
- [ ] « À corriger » sans commentaire est refusé.
- [ ] L'historique garde toutes les relectures, la plus récente en premier.
- [ ] La fiche d'une scène de Marc vérifie les ancres avec les textes de l'API, et trouve les mêmes problèmes que `pnpm scenes:check`.
- [ ] `pnpm scenes:check` donne exactement la même sortie qu'avant sa réécriture.
- [ ] Si l'API des textes ne répond pas, la fiche d'une scène affiche le message prévu et reste relisible.
- [ ] `robots.txt` exclut `/admin` ; les pages portent `noindex`.
- [ ] Aucune requête de l'admin ne touche `user_sync` ni `user_data`.
- [ ] `pnpm arch:check` et `pnpm build` passent.
- [ ] Le lecteur ne change pas : aucune page du lecteur n'appelle la base pour afficher du contenu éditorial.

## 8. Risques & questions ouvertes

- **Tests.** Le dépôt n'a pas encore de lanceur de tests. Il faut en choisir un pour les fonctions pures (le `node:test` intégré lancé par `tsx` évite une dépendance). À trancher au début de l'implémentation.
- **Clés qui bougent.** Si une clé change (un quiz déplacé d'un chapitre à un autre), l'élément repart « Non relu ». Accepté pour la phase 1 : la phase 2 ajoutera des identifiants stables aux contenus qui n'en ont pas.
- **Grain des éléments.** Un chapitre de scènes est relu d'un bloc. Si c'est trop gros pour les longs chapitres, on pourra descendre à la scène ou à la parole plus tard, sans changer le schéma (la clé s'allonge : `marc:3#12`).
- **Textes du site.** Regrouper `legal.ts` par bloc (site, éditeur, hébergeur, crédits…) suffit-il, ou faut-il une clé par texte ? Proposition : par bloc.
- **Phase 2.** Brouillons en base et publication vers le dépôt (modèle B), envoi d'images : spec à écrire. Le registre, les clés `(family, key)` et l'empreinte sont faits pour qu'un brouillon s'y rattache : publier un brouillon revient à produire un nouveau contenu, donc une nouvelle empreinte, donc une relecture périmée.
