# Spec 48 — Carnet : un seul lieu pour retrouver

> **Statut** : Livré sur develop (2026-12-31), en ligne avec la version 0.14.0 · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 10 (notes), spec 34 ; [spec 56](56-mobile-reprise-donnees-etudes.md)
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

- [x] Un verset rangé dans une étude apparaît dans le carnet avec sa note
- [x] Un lecteur existant retrouve tous ses signets, notes et favoris

## 7. Questions ouvertes

- ~~**Ordinateur**~~ : tranché le 2026-12-31, le carnet s'applique aussi au grand écran.

## 8. Réalisation (2026-12-31)

- **Carnet** : `o-notebook-sheet.tsx`, une feuille au style du dock (centrée, 512 px au plus, sur ordinateur). Il s'ouvre par « Carnet » dans le dock du téléphone, par l'icône carnet du dock de l'ordinateur, et par les raccourcis B (études), N (notes) et F (étude « Favoris »). Le dock du téléphone s'efface avant lui.
- **Études** : une carte par étude (pastille de couleur, nom, six premières références, nombre de versets et de notes) et un champ « Nouvelle étude… » avec « Créer ». Toucher une carte ouvre l'étude : ses versets dans l'ordre, avec leurs notes ; chacun peut monter, descendre ou être retiré ; l'étude peut être renommée ou supprimée (deuxième toucher pour confirmer). La dernière étude ouverte est notée pour l'accueil.
- **Surlignés** : ceux de la version lue, dans l'ordre de la Bible, rangés par chapitre ; la couleur suit les lignes du texte (`box-decoration-break: clone`).
- **Notes** : la plus récente d'abord ; la note, puis la référence et deux lignes du passage. Toucher la note ouvre l'éditeur ; à sa fermeture, le carnet revient sur les notes.
- **Une référence** ouvre le passage dans la lecture, verset signalé.
- **Onglets vides** : le geste à faire, avec les mots exacts des boutons (« Étude », « Surligner », « Noter »).
- **En bas** : « Historique de lecture » (l'historique a quitté le menu du Carnet), et « Retrouver sur tous vos appareils » sans compte connecté.
- **Étude « Favoris »** : elle existe toujours, même vide, pour qu'on puisse y ranger un verset ; elle ne revient pas si le lecteur la supprime.
- **Liens** : `/read?carnet=etudes|surlignes|notes|<id d'étude>` ouvre le carnet ; l'ancien `/read?signets=1` ouvre les études. La page `/favoris` montre l'étude « Favoris » et garde la sauvegarde des données.
- **Retirés** : les panneaux Signets et Mes notes, et le menu du Carnet (`m-bookmark-panel`, `m-notes-panel`, `m-dock-overflow`).

## Itérations

- **[Spec 60](60-mobile-notes-listes-pilules-verset-insere.md)** : onglet Notes en listes avec pilules, note en lecture seule (chevron), verset inséré dans le corps de note (2027-01).
