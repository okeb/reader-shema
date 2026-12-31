# Spec 56 — Études : modèle et reprise des données

> **Statut** : En cours · modèle et reprise faits (2026-12-31), visibles avec le carnet ([M6](48-mobile-carnet.md)) · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : lot 0 ([spec 42](42-refonte-mobile.md)), specs 22 et 39 (synchronisation)
>
> Partie de la [refonte mobile](42-refonte-mobile.md)

## 1. Objectif

Faire évoluer les données pour les études, et reprendre les signets, favoris, notes et surlignages existants sans rien perdre.

## 2. Valeur utilisateur

Un lecteur qui utilise déjà le site retrouve tout ce qu'il avait gardé, à sa nouvelle place.

## 3. Périmètre

- **Inclus** : le modèle des études, la reprise locale et la reprise des données synchronisées.
- **Exclu** (pour cette itération) : la suppression des anciennes données.

## 4. Modèle et reprise

Les données existent déjà et se synchronisent avec le compte. Deux règles du modèle actuel bloquent les études :

- **Un verset n’appartient qu’à un seul groupe de signets.** Le ranger ailleurs le déplace (`addToGroup` retire l’ancien). Il faut permettre plusieurs études par verset.
- **Les versets d’un groupe n’ont pas d’ordre choisi.** Il faut l’enregistrer pour [M7](49-mobile-etude.md) et [M8](50-mobile-presenter.md).

Un troisième point est à trancher : chaque clé contient la version (`bym:marc:2:5`). Un verset surligné en BYM ne l’est donc pas en LSG.

Le modèle visé :

| Objet | Contenu | Règle |
| --- | --- | --- |
| Surlignage | Verset, couleur | Une seule couleur par verset |
| Note | Passage, texte, date | Un verset, ou des versets qui se suivent |
| Étude | Nom, liste ordonnée de versets, date | Un verset n’y figure qu’une fois |
| Préférences et position | Réglages de lecture et de présentation, dernier verset lu, dernière étude ouverte | Propres à l’appareil ou au compte, comme aujourd’hui |

Un verset peut appartenir à plusieurs études. Le lien entre une note et une étude se calcule par la référence ; il n’est pas enregistré.

**Reprise des données**

| Aujourd’hui | Clé enregistrée | Devient |
| --- | --- | --- |
| Groupes de signets | `bymBookmarkGroups` | Des études, même nom et même couleur |
| Signets | `bymBookmarks` | Les versets de ces études, dans l’ordre d’ajout |
| Favoris | `bymFavorites` | Une étude « Favoris », modifiable comme les autres |
| Surlignages | `bymHighlights` | Inchangés |
| Notes | `bymNotes` | Inchangées, y compris sur des versets dispersés |
| Position | `bym:last-position` | Ajouter le verset ; aujourd’hui, seul le chapitre est gardé |
| Historique | `bym:nav-history` | « Lus récemment » |

- Livrer le lot 0 avant toute reprise, sinon les favoris sont repris vides.
- La reprise couvre le stockage local et les données synchronisées (`favorites`, `bookmarkGroups`, `bookmarks`).
- Elle peut être relancée sans créer de doublon.
- Un appareil resté sur l’ancienne version ne doit pas écraser les études : prévoir de nouveaux types de synchronisation.
- Les anciennes données restent en place jusqu’à la version suivante.

## 5. Fichiers à modifier

- `src/presentation/stores/bookmarks.store.ts`
- `src/presentation/stores/favorites.store.ts`
- `src/presentation/stores/reading-position.store.ts`
- `src/presentation/lib/sync/`

## 6. Critères d'acceptation

- [ ] Un lecteur existant retrouve tous ses signets, notes et favoris
- [ ] Un verset peut être rangé dans deux études, et l'ordre choisi est gardé
- [x] Relancer la reprise ne crée aucun doublon
- [x] Un appareil resté sur l'ancienne version n'efface pas les études

## 7. Décisions (2026-12-31)

- **Surlignages et versions :** ils restent propres à chaque version, comme aujourd'hui (choix de l'utilisateur). Aucune reprise des surlignages.
- **Grand écran :** le carnet et le panneau du verset s'appliquent aussi à l'ordinateur (choix de l'utilisateur). Les études y remplacent donc aussi les signets et les favoris.

## 8. Réalisation

- **Modèle** : `src/domain/entities/study.entity.ts`. Une étude a un nom, une couleur, une date de création, une date de modification et une liste ordonnée de versets. Un verset n'y figure qu'une fois ; il peut figurer dans plusieurs études.
- **Stockage** : `src/presentation/stores/studies.store.ts`, clé `bymStudies`. Il garde aussi la dernière étude ouverte, propre à l'appareil.
- **Reprise** : `importLegacy` (`src/domain/services/study.service.ts`), lancée par `attachStudiesImport` (`src/presentation/lib/studies-import.ts`) au chargement de chaque page et à chaque arrivée d'anciennes données, avec ou sans compte.
  - Un groupe de signets devient l'étude `g-<id du groupe>`, même nom et même couleur, à son premier signet. Les groupes vides « Mes versets », créés d'office sur chaque appareil, ne deviennent rien.
  - Les signets deviennent ses versets, dans l'ordre d'ajout.
  - Les favoris rejoignent l'étude `favoris` (« Favoris »), modifiable comme les autres.
  - Chaque élément repris est marqué (`imported`) : relancer la reprise ne crée aucun doublon, et une étude supprimée (`deleted`) ne revient pas. Les ids sont les mêmes sur chaque appareil.
- **Synchronisation** : nouveau type `studies`, fusionné à chaque échange (une étude par id, la plus récemment modifiée l'emporte ; marques et suppressions s'additionnent ; ordre stable). Un appareil resté sur l'ancienne version ne connaît pas ce type et ne peut pas l'écraser. Ce qu'il publie encore en favoris ou signets rejoint les études par la reprise.
- **Position** : elle garde le premier verset visible et l'intertitre de sa section (`verse`, `heading`), noté au fil du défilement.
- **Sauvegarde** : le fichier de sauvegarde inclut les études ; à la restauration, elles se fusionnent comme entre deux appareils.
- **Anciennes données** : `bymBookmarkGroups`, `bymBookmarks` et `bymFavorites` restent en place jusqu'à la version suivante.
- **Vérifié dans le navigateur** : un groupe de deux signets et un favori deviennent « Le pardon » (Marc 1:4, Marc 2:5) et « Favoris » (Jean 3:16) ; le groupe vide est ignoré ; un rechargement ne change rien.
