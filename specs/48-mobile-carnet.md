# Spec 48 — Carnet : un seul lieu pour retrouver

> **Statut** : Proposé · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 10 (notes), spec 34 ; [spec 56](56-mobile-reprise-donnees-etudes.md)
>
> Modification **M6** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Le carnet remplace les trois panneaux séparés Signets, Mes notes et Favoris.

## 2. Valeur utilisateur

Tout ce que le lecteur garde est au même endroit : études, surlignages et notes.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : le partage d’un carnet avec d’autres.

## 4. Comportement et écrans

```text
+------------------------------------+
| Mon carnet                       X |
| [ ÉTUDES ]   Surlignés     Notes   |
+------------------------------------+
| +--------------------------------+ |
| | Le pardon                      | |
| | Marc 1:4, 2:5, 2:7             | |
| | 3 versets, 3 notes             | |
| +--------------------------------+ |
| | Le sabbat                      | |
| | Marc 2:27, 2:28, 3:4           | |
| | 3 versets                      | |
| +--------------------------------+ |
| ( Nouvelle étude...    ) [ Créer ] |
+------------------------------------+
```

- Études : une carte par étude, avec ses premières références (six au plus), pour la reconnaître sans l’ouvrir.
- **Surlignés :** les versets rangés par chapitre. La couleur suit les lignes du texte, sans remplir de bloc.
- **Notes :** la note d’abord, puis la référence et deux lignes du passage. Toucher la note permet de la modifier, puis ramène à la liste.
- Un onglet vide explique le geste à faire, avec les mots exacts des boutons.
- Toucher une référence ouvre le passage dans la lecture.
- Garder « Retrouver sur tous vos appareils » en bas du carnet, sans compte connecté.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-bookmark-panel.tsx`
- `src/presentation/components/molecules/m-notes-panel.tsx`
- `app/[locale]/favoris/page.tsx`
- `src/presentation/stores/bookmarks.store.ts`

## 6. Critères d'acceptation

- [ ] Un verset rangé dans une étude apparaît dans le carnet avec sa note
- [ ] Un lecteur existant retrouve tous ses signets, notes et favoris

## 7. Questions ouvertes

- ~~**Ordinateur**~~ : tranché le 2026-12-31, le carnet s'applique aussi au grand écran.
