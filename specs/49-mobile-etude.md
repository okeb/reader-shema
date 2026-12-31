# Spec 49 — Étude : préparer un sujet

> **Statut** : Livré sur develop (2026-12-31) · **Priorité** : 🟠 Moyenne · **Effort** : M · **Dépendances** : [spec 48](48-mobile-carnet.md), [spec 46](46-mobile-recherche-par-mot.md), [spec 56](56-mobile-reprise-donnees-etudes.md)
>
> Modification **M7** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Une étude réunit des versets de plusieurs endroits, dans l’ordre choisi, avec leurs notes.

## 2. Valeur utilisateur

On relit une étude au calme ; modifier est un geste à part.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : le glisser-déposer pour changer l’ordre.

## 4. Comportement et écrans

```text
LIRE
+------------------------------------+
| < Études              Modifier   X |
|                                    |
| Le pardon                          |
| 3 versets, 3 notes                 |
+------------------------------------+
| Marc 1:4                           |
| Texte complet du verset...         |
| (crayon) Jean annonce le pardon.   |
+------------------------------------+
| Marc 2:5                           |
| [Texte surligné, sur les lignes]   |
| (crayon) Ajouter une note          |
+------------------------------------+
| Copier toute l'étude               |
| ( + Verset )  (    Présenter     ) |
+------------------------------------+

MODIFIER
+------------------------------------+
| Modifier l'étude            OK   X |
| ( Le pardon                      ) |
+------------------------------------+
| Marc 1:4                 ^   v   X |
| Jean parut, baptisant dans...      |
+------------------------------------+
| Marc 2:5                 ^   v   X |
| Jésus, voyant leur foi...          |
+------------------------------------+
| Supprimer cette étude              |
+------------------------------------+
```

- L’étude s’ouvre en lecture, sans bouton sur les versets. « Modifier » donne accès au nom, à l’ordre, au retrait et à la suppression.
- « + Verset » et « Présenter » restent fixes en bas de l’écran.
- Chaque note est sous son verset. Une note sur plusieurs versets s’affiche une seule fois et rappelle son passage.
- Un verset ajouté se place à la fin. Les flèches changent l’ordre.
- « + Verset » ouvre la recherche ([M4](46-mobile-recherche-par-mot.md)). Toucher un résultat l’ajoute et ramène à l’étude. Un chapitre seul (« marc 3 ») liste ses versets.
- La croix retire le verset de l’étude, pas sa note ni son surlignage. Un message propose « Annuler » pendant six secondes.
- « Supprimer cette étude » demande un second toucher. Les notes restent dans l’onglet Notes.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-bookmark-panel.tsx`
- `src/presentation/components/molecules/m-notes-panel.tsx`
- `app/[locale]/favoris/page.tsx`
- `src/presentation/stores/bookmarks.store.ts`

## 6. Critères d'acceptation

- [x] Un verset rangé dans une étude apparaît dans le carnet avec sa note
- [x] L’ordre choisi dans l’étude est celui de la présentation
- [x] Une étude s’ouvre sans bouton de modification sur les versets ; retirer un verset peut s’annuler

## 7. Décisions

- **Où** : dans le carnet (`o-notebook-sheet.tsx`, `StudyDetail`), sur téléphone et sur ordinateur. Le titre de la feuille suit le mode : le nom de l'étude, « Modifier l'étude », « Ajouter un verset ».
- **Lire** : « < Études » et « Modifier » en tête ; chaque verset en entier, dans la police de lecture, son surlignage sur les lignes (couleur de sa version) ; la référence ouvre le passage. « Ajouter une note » n'apparaît que sous un verset qu'aucune note ne couvre. Toucher une note l'ouvre dans l'éditeur ; à sa fermeture, le carnet revient sur l'étude.
- **Copier toute l'étude** : le nom, puis chaque référence, son texte et ses notes (précédées d'un tiret).
- **+ Verset** : la recherche de la spec 46 en mode « choisir » (`PassageSearch onPick`). Une référence liste les versets du chapitre ou du passage, une coche marque ceux déjà dans l'étude ; un mot donne ses versets. Le verset choisi est ajouté dans la version lue, et l'on revient à l'étude.
- **Modifier** : le nom (enregistré en quittant le champ ou avec OK), les flèches, la croix, et « Supprimer cette étude » (« Toucher encore pour supprimer »). Après une croix, « Marc 2:6 retiré de l'étude · Annuler » reste six secondes ; « Annuler » remet le verset à sa place (`insertVerse`).
- **Présenter** : ouvre la spec 50.
- **Fichiers** : la section 5 citait les anciens panneaux, supprimés avec la spec 48.


## Icône d'une étude (2026-12-31)

À la demande de l'utilisateur, une étude peut porter une icône de la collection de l'app (Hugeicons).

- **Choix** : dans « Modifier », le rond à gauche du nom déplie le sélecteur : « Aucune » (pastille de couleur), 40 suggestions, et une recherche dans toute la collection (mots anglais, service Iconify, celui d'où l'app charge déjà ses icônes ; seuls les mots tapés partent).
- **Affichage** : l'icône, dans la couleur de l'étude, remplace la pastille dans le carnet, le sélecteur d'étude et l'accueil (`StudyMark`).
- **Données** : champ facultatif `icon` (`hugeicons:…`), synchronisé avec l'étude ; un nom invalide est écarté à la lecture (`isStudyIconName`).
- **Icônes des boutons (2026-12-31)** : à la demande de l'utilisateur, les onglets du carnet (Études `book-open-01`, Surlignés `highlighter`, Notes `notebook-pen`) et les boutons Créer, Modifier, Supprimer portent une icône à côté du libellé.
- **Onglets et listes vides (2026-12-31)** : à la demande de l'utilisateur, les trois boutons du carnet deviennent un vrai bloc d'onglets (fond sombre `bg-black/40`, coins `rounded-[14px]`, onglet choisi `bg-white/[0.12]`). Le contenu entre en fondu avec un glissement depuis la droite quand on va vers un onglet plus à droite, depuis la gauche sinon (sans mouvement si l'utilisateur réduit les animations). Les listes vides (carnet, historique, choix d'étude) utilisent `EmptyState` : icône dans un rond, titre, geste à faire.
