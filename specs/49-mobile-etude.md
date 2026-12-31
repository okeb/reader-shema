# Spec 49 — Étude : préparer un sujet

> **Statut** : Proposé · **Priorité** : 🟠 Moyenne · **Effort** : M · **Dépendances** : [spec 48](48-mobile-carnet.md), [spec 46](46-mobile-recherche-par-mot.md), [spec 56](56-mobile-reprise-donnees-etudes.md)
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

- [ ] Un verset rangé dans une étude apparaît dans le carnet avec sa note
- [ ] L’ordre choisi dans l’étude est celui de la présentation
- [ ] Une étude s’ouvre sans bouton de modification sur les versets ; retirer un verset peut s’annuler

## 7. Questions ouvertes

Aucune à ce jour.
