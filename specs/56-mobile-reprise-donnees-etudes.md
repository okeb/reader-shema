# Spec 56 — Études : modèle et reprise des données

> **Statut** : Proposé · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : lot 0 ([spec 42](42-refonte-mobile.md)), specs 22 et 39 (synchronisation)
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
- [ ] Relancer la reprise ne crée aucun doublon
- [ ] Un appareil resté sur l'ancienne version n'efface pas les études

## 7. Questions ouvertes

- **Surlignages et versions :** un surlignage fait en BYM doit-il apparaître en LSG ?
