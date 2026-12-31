# Spec 47 — Panneau du verset : comprendre, surligner, garder

> **Statut** : Proposé · **Priorité** : 🔴 Haute · **Effort** : L · **Dépendances** : specs 08, 09, 10, 11, 12, 30 ; [spec 56](56-mobile-reprise-donnees-etudes.md)
>
> Modification **M5** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Toucher un verset remplace déjà le dock par une barre d’actions, sur écran tactile seulement. Cette barre met cinq actions au même niveau et cache Signet et Surligner derrière « Plus ». Elle devient un panneau à trois groupes.

## 2. Valeur utilisateur

Les outils se rangent selon la question du lecteur, et aucun n’est caché derrière « Plus ».

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : les modes Lecture, Étude, Prêche.

## 4. Comportement et écrans

**Aujourd’hui**

```text
+------------------------------------+
| Marc 2:5 · 1 verset  Désélectionner|
+------------------------------------+
| Partager Favori Héb/Grec Note Plus |
|                                 |  |
|                    Signet <-----+  |
|                    Surligner <--+  |
+------------------------------------+
```

**Demain**

```text
+------------------------------------+
| ...                                |
| 5 [Verset sélectionné, souligné]   |
| ...                                |
+------------------------------------+
| Marc 2:5                copier   X |
|                                    |
| Comprendre                         |
| [ α Grec ] [ Comparer ] [ Renvois ]|
|                                    |
| Surligner          (j) (v) (b) (r) |
+------------------------------------+
| Garder         [ Noter ] [ Étude ] |
+------------------------------------+
```

**Sélection**

- Un toucher sélectionne le verset, un second le retire. Toucher d’autres versets les ajoute.
- Le titre suit la sélection : « Marc 2:4-5 », ou « Marc 2:3, 5 » si les versets sont séparés.
- Le texte remonte si le panneau cache le verset touché.
- Changer de chapitre ou toucher X vide la sélection et rend le dock.

**Actions**

| Action | Effet |
| --- | --- |
| Grec (ou Hébreu), Comparer, Renvois | Chacun ouvre directement son contenu, sans onglets |
| Une couleur | Surligne, puis ferme le panneau |
| La couleur déjà active | Retire le surlignage |
| Noter | Ouvre la note du passage, ou une note vide, avec le verset rappelé au-dessus |
| Étude | Ouvre la liste des études à cocher, et un champ pour en créer une |
| Copier | Copie le texte, la référence et la version |

- Les pastilles n’ont pas de nom visible. Chacune porte un nom pour les lecteurs d’écran, et une coche quand elle est active.
- Si les versets choisis ne se suivent pas, « Noter » s’efface et « Étude » reste. Cette règle n’est pas encore dans le prototype.
- « Verset révisé » garde son icône dans le texte.
- L’audio d’un verset ne s’affiche que sur le verset sélectionné : c’est l’option « Sélection », qui devient le réglage par défaut.
- **Grec ou Hébreu :** montre les mots d’origine sous ce verset ([M13](55-mobile-mots-origine.md)). Ne pas l’appeler « Langue » : on le confondrait avec la langue de l’application.
- **Comparer :** le verset dans chaque version, avec les mots différents soulignés. La comparaison ignore les majuscules, les accents et la ponctuation.
- **Renvois :** la référence et le texte complet de chaque passage lié.

**À garder de l’existant**

- « Partager » : copier le verset, copier le lien, partager. L’icône « copier » du schéma ouvre ce menu.
- Les six couleurs de `HIGHLIGHT_COLORS`. Le prototype n’en montre que quatre : vérifier que six pastilles tiennent sur 320 px.
- Sur ordinateur, la pilule flottante reprend les mêmes trois groupes.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-verse-actions.tsx`
- `src/presentation/components/molecules/m-bookmark-picker.tsx`
- `src/presentation/components/molecules/m-note-editor.tsx`

## 6. Critères d'acceptation

- [ ] Toucher un verset montre Comprendre, Surligner et Garder, et le verset reste visible
- [ ] Versets dispersés : « Étude » est proposé, « Noter » ne l’est pas
- [ ] Tout se fait au clavier et avec un lecteur d’écran ; aucune information ne passe par la seule couleur
- [ ] En Marc 2:5, « Comparer » souligne « pardonnés » et « remis »

## 7. Questions ouvertes

- **Surlignages et versions :** un surlignage fait en BYM doit-il apparaître en LSG ?
- **Hauteur du panneau :** il occupe un peu moins de la moitié d’un écran courant. Faut-il replier « Comprendre » en un seul bouton ?
