# Spec 42 — Refonte de l'expérience mobile : vue d'ensemble

> **Statut** : En cours (lots 0 à 4 livrés) · **Priorité** : 🔴 Haute · **Effort** : L · **Dépendances** : lot 0 (correctif, [PR #1](https://github.com/okeb/reader-shema/pull/1))

## 1. Objectif

Le lecteur mobile passe à un dock de trois zones, un panneau unique au toucher d’un verset et un carnet qui réunit tout ce que le lecteur garde. Treize modifications ([M1](43-mobile-barre-du-haut.md) à [M13](55-mobile-mots-origine.md)) partent de la version en ligne v0.12.0 et suivent le [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé).

Cette spec donne le cadre et l'ordre. Chaque modification a sa propre spec.

## 2. Les modifications

| Repère | Spec | Priorité | Effort |
| --- | --- | --- | --- |
| M1 | [Barre du haut : la version remplace la roue](43-mobile-barre-du-haut.md) | 🔴 Haute | S |
| M2 | [Dock : cinq boutons deviennent trois zones](44-mobile-dock-trois-zones.md) | 🔴 Haute | M |
| M3 | [Chapitre suivant : la suite s’offre en fin de lecture](45-mobile-chapitre-suivant.md) | 🔴 Haute | S |
| M4 | [Recherche : des références et des mots](46-mobile-recherche-par-mot.md) | 🟠 Moyenne | M |
| M5 | [Panneau du verset : comprendre, surligner, garder](47-mobile-panneau-verset.md) | 🔴 Haute | L |
| M6 | [Carnet : un seul lieu pour retrouver](48-mobile-carnet.md) | 🔴 Haute | M |
| M7 | [Étude : préparer un sujet](49-mobile-etude.md) | 🟠 Moyenne | M |
| M8 | [Présenter : l’aide-mémoire de celui qui parle](50-mobile-presenter.md) | 🟢 Basse | M |
| M9 | [Réglages : un seul panneau au lieu de deux](51-mobile-reglages.md) | 🔴 Haute | M |
| M10 | [Accueil : lire tout de suite, ou reprendre](52-mobile-accueil.md) | 🔴 Haute | M |
| M11 | [Bouton « i » : le livre, les personnages et les scènes](53-mobile-infos-chapitre.md) | 🟠 Moyenne | M (technique) + éditorial |
| M12 | [Questions : lire en cherchant](54-mobile-question-a-reperer.md) | 🟠 Moyenne | M + éditorial |
| M13 | [Mots d’origine : le grec et l’hébreu sous le texte](55-mobile-mots-origine.md) | 🟠 Moyenne | L |
| Données | [Études : modèle et reprise des données](56-mobile-reprise-donnees-etudes.md) | 🔴 Haute | M |

## 3. Ordre de livraison

| Lot | Modifications | Résultat pour le lecteur |
| --- | --- | --- |
| 1. Naviguer | [M1](43-mobile-barre-du-haut.md) barre du haut, [M2](44-mobile-dock-trois-zones.md) dock, [M3](45-mobile-chapitre-suivant.md) chapitre suivant, [M9](51-mobile-reglages.md) réglages, [M10](52-mobile-accueil.md) première visite | Tout est à portée de pouce |
| 2. Marquer et retrouver | [M5](47-mobile-panneau-verset.md) panneau du verset, [M6](48-mobile-carnet.md) carnet, [M10](52-mobile-accueil.md) accueil au retour, reprise des données | Un seul endroit pour tout ce qu’il garde |
| 3. Chercher | [M4](46-mobile-recherche-par-mot.md) recherche par mot | Il trouve un verset sans connaître sa référence |
| 4. Étudier et prêcher | [M7](49-mobile-etude.md) étude, [M8](50-mobile-presenter.md) présenter | Il prépare puis présente un message |
| 5. Découvrir | [M11](53-mobile-infos-chapitre.md) infos du livre et du chapitre, pages de lieux, [M12](54-mobile-question-a-reperer.md) questions en lisant | Il voit qui parle, où, et lit avec une question en tête |
| 6. Choisir un passage | Sélecteur de livre, de chapitre et de verset au téléphone (spec à écrire après validation du prototype) | Il va droit au verset, sans petite fenêtre |
| 7. Mots d’origine | [M13](55-mobile-mots-origine.md) le grec et l’hébreu sous le texte | Il voit quel mot d’origine correspond à chaque mot |

**Où en est-on (0.19.1, 31 décembre 2026) :** les lots 0 à 4 sont livrés. Restent les lots 5, 6 et 7. Le lot 7 peut passer avant le 5 : ses données existent déjà dans l’API, alors que M11 demande un travail éditorial chapitre par chapitre.

Les schémas montrent la disposition, pas les proportions. L’existant est décrit d’après le code : `reader-shema` (67140cc) et `shema-api` (49f3b3e).

## 4. Lot 0 : des données perdues au rechargement

> **Livré** par la [PR #1](https://github.com/okeb/reader-shema/pull/1).

Les favoris, la position de lecture et l'historique étaient enregistrés mais jamais relus. Après un rechargement, le lecteur sans compte ne les retrouvait plus. C'est pour cela que l'accueil proposait toujours Jean 1.

- **Cause :** `partialize` renvoie la valeur seule (`s.favorites`) au lieu d'un objet (`{ favorites }`). À la relecture, `persist` la fusionnait au mauvais endroit.
- **Six stores touchés :** `favorites`, `reading-position`, `navigation-history`, `quiz-seen`, `sync-meta`, `sync-queue`.
- **Correction :** une fusion commune, `mergeField`. Le format enregistré ne change pas.

Sans ce lot, « Reprendre », « Lus récemment » et la reprise des favoris ne peuvent pas fonctionner.

## 5. À quoi sert chaque outil

Un outil répond à une seule question du lecteur. Si deux outils répondent à la même, l’un des deux disparaît.

| Groupe | Outil | Question du lecteur | Sur le site aujourd’hui |
| --- | --- | --- | --- |
| Comprendre | Grec, ou Hébreu | Que dit le mot hébreu ou grec ? | « Hébreu/Grec », dans le dock de sélection |
| Comprendre | Comparer | Comment d’autres versions le traduisent ? | Dans le menu de version |
| Comprendre | Renvois | Où en parle-t-on ailleurs ? | Icône après le verset sélectionné |
| Surligner | Une pastille par couleur | Qu’est-ce qui me marque ? | Caché : sélection, « Plus », puis « Surligner » |
| Garder | Noter | Qu’est-ce que j’en retiens ? | « Note », dans le dock de sélection |
| Garder | Étude | Avec quels versets va-t-il ? | Caché : sélection, « Plus », puis « Signet » |

- **Une note contient des mots, une étude contient des versets.** La note porte sur un seul passage : un verset, ou plusieurs qui se suivent.
- **Des versets dispersés forment une étude.** Leurs notes les suivent.
- **« Signets » devient « Études ».** Le mot signet évoque un marque-page, pas un dossier.
- **« Favoris » disparaît comme outil.** Il répond à la même question que surligner. Les favoris existants deviennent une étude nommée « Favoris ».
- **Pas de modes Lecture, Étude, Prêche.** La lecture est l’écran normal, l’étude commence en touchant un verset, le prêche en touchant « Présenter ».

## 6. Règles communes

- Respecter l’architecture du dépôt : `pnpm arch:check` sans nouvelle alerte.
- Ajouter une entrée au journal des versions : `pnpm changelog:check`.
- Relire [M10](52-mobile-accueil.md) avec [la doctrine 00](00-principes-gamification.md) : décrire et orienter, jamais féliciter ni compter des jours.

## 7. Critères d'acceptation

À vérifier sur un iPhone (Safari) et un Android (Chrome), dès 320 px de large, en clair et en sombre.

- [ ] Sans compte, un favori, la position et l’historique sont toujours là après un rechargement
- [ ] Un lecteur existant retrouve tous ses signets, notes et favoris
- [ ] Tout se fait au clavier et avec un lecteur d’écran ; aucune information ne passe par la seule couleur
- [ ] Aucun réglage actuel n’a disparu

Les autres critères sont dans la spec de chaque modification.

## 8. Risques et questions ouvertes

- **Avant de développer le lot 2 :** montrer le prototype à trois ou quatre lecteurs et demander : « Où irais-tu pour garder ce verset pour une étude ? » S’ils hésitent, changer les mots avant le design.
- **Ordinateur :** tranché le 2026-12-31, la refonte vaut pour le téléphone seulement (sous le point de rupture `md`). L'ordinateur reste comme avant.
- **Lot 1 livré** le 2026-12-31 (version 0.13.0) : specs 43, 44, 45, 51 et la première visite de la spec 52.
- **Lot 2 terminé** le 2026-12-31 sur develop (version 0.14.0 à publier) : specs 56, 47, 48 et le retour de la spec 52. Le carnet et le panneau du verset valent aussi pour l'ordinateur ; les surlignages restent propres à chaque version. Le test du prototype auprès de lecteurs n'a pas été fait.
- **Lot 3 livré** le 2026-12-31 (version 0.15.0) : spec 46, recherche par mot.
- **Lot 4 terminé** le 2026-12-31 sur develop : specs 49 (étude) et 50 (présenter).
