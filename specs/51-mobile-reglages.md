# Spec 51 — Réglages : un seul panneau au lieu de deux

> **Statut** : Livré (2026-12-31) · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 03 (réglages de lecture), spec 20 (couleur)
>
> Modification **M9** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

La roue et « Aa » fusionnent dans une feuille qui monte du bas. Trois réglages sont visibles, le reste est replié. Le texte derrière la feuille n’est pas assombri : on voit l’effet en direct.

## 2. Valeur utilisateur

Un seul endroit pour l’affichage, avec l’effet visible en direct.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : la suppression d’un réglage existant.

## 4. Comportement et écrans

```text
+------------------------------------+
| Texte et affichage               X |
| Taille du texte                    |
| A ----------o------------------- A |
| Thème                              |
| ( Clair )  ( Sombre )  ((Système)) |
| Sous chaque mot du texte           |
| ([x] Grec)([x] Prononc.)([ ] Num.) |
| Plus de réglages v                 |
+------------------------------------+
```

| Place | Réglages |
| --- | --- |
| Visible | Taille du texte, thème, mots d’origine ([M13](55-mobile-mots-origine.md)) |
| Plus de réglages | Police, police du livre, interligne, largeur, fond de lecture, disposition, renvois, audio des versets, versets révisés, mode focus |
| Plus de réglages, à la fin | Couleur d’accent, icône, réduire les animations, questions |
| En bas de la feuille | Se connecter |

Aucun réglage actuel n’est supprimé. Le prototype n’en montre qu’une partie.

- Un choix unique (thème, interligne, disposition) s’affiche en boutons ronds, le choix actif cerclé. Il ne doit pas ressembler à des onglets.
- Un réglage oui ou non, comme « Questions en lisant », est un interrupteur.
- Le choix de la version ([M1](43-mobile-barre-du-haut.md)) montre le même verset dans chaque version, et une coche sur la version active.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-reading-settings.tsx`
- `src/presentation/components/molecules/m-appearance-menu.tsx`

## 6. Critères d'acceptation

- [ ] Aucun réglage actuel n’a disparu

## 7. Décisions

- **Téléphone seulement** (sous `md`) : `o-text-settings-sheet.tsx`, ouverte par « Aa » du dock. Sur ordinateur, la roue (`m-appearance-menu`) et « Aa » (`m-reading-settings`) restent comme avant.
- « Sous chaque mot du texte » arrive avec [M13](55-mobile-mots-origine.md) (lot 5). En attendant, seuls la taille et le thème sont visibles.
- Colonnes reste visible à partir de 640 px, comme dans le panneau d'ordinateur. La variante du logo et les raccourcis clavier restaient déjà réservés à l'ordinateur.
- Sous « Plus de réglages », à la fin : couleur d'accent, icône, réduire les animations, questions, puis l'avatar si l'on est connecté.
