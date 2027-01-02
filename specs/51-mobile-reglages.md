# Spec 51 — Réglages : un seul panneau au lieu de deux

> **Statut** : Livré (2026-12-31) · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 03 (réglages de lecture), spec 20 (couleur)
>
> Modification **M9** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

La roue et « Aa » fusionnent dans une feuille qui monte du bas. Trois réglages sont visibles, le reste est replié. Un voile sombre couvre le texte à l’ouverture, comme pour le carnet ; il s’efface au premier réglage, et la page reste visible au-dessus de la feuille.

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
- [ ] Dans le lecteur, la page reste visible au-dessus de la feuille, sans voile dès le premier réglage
- [ ] Le verset en haut de l’écran reste à sa place quand le texte change de hauteur

## 7. Décisions

- **Téléphone seulement** (sous `md`) : `o-text-settings-sheet.tsx`, ouverte par « Aa » du dock. Sur ordinateur, la roue (`m-appearance-menu`) et « Aa » (`m-reading-settings`) restent comme avant.
- « Sous chaque mot du texte » arrive avec [M13](55-mobile-mots-origine.md) (lot 5). En attendant, seuls la taille et le thème sont visibles.
- Colonnes reste visible à partir de 640 px, comme dans le panneau d'ordinateur. La variante du logo et les raccourcis clavier restaient déjà réservés à l'ordinateur.
- Sous « Plus de réglages », à la fin : couleur d'accent, icône, réduire les animations, questions, puis l'avatar si l'on est connecté.

- **Voile sombre (2027-01-02)** : à la demande de l'utilisateur, la feuille s'ouvre sur le même voile que le carnet (`bg-black/40`). Avant, le texte derrière n'était pas assombri.
- **Rendu en direct (2027-01-02, demande de l'utilisateur)** : dans le lecteur, on voit l'effet des réglages sur la vraie page, plutôt que sur un verset d'exemple.
  - La feuille occupe au plus 52 % de l'écran (340 px au moins, pour le paysage) ; ses réglages défilent sous l'en-tête fixe.
  - Le voile s'efface en fondu au premier réglage modifié, et revient à l'ouverture suivante.
  - Le premier verset visible garde sa place quand le texte change de hauteur : même ancrage que les mots d'origine (`use-origin-display.ts`).
  - Sur l'accueil, sans chapitre derrière, la feuille garde sa hauteur et son voile.
- **Style du dock (2026-12-31, demande de l'utilisateur, spec 57)** : la feuille reprend la surface sombre du dock (`DOCK_SHEET`), décollée des bords de 12 px, coins arrondis à 22 px.
  - Les choix sont des pastilles rondes un ton plus clair (`DOCK_PILL`) ; l'active est en orange.
  - Interrupteurs, « Plus de réglages » et ligne du compte prennent le survol orange léger.
  - Les pastilles de couleur, d'icône et d'avatar actives sont cerclées d'orange.
  - Un trait fin sépare le thème de « Plus de réglages ».
  - Le dock descend avant que la feuille ne monte, et remonte après sa sortie (`openAfterDock`, `dockAway`).

### Sections repliables (2026-12-31, demande de l'utilisateur)

Sous la taille du texte et le thème, le bouton « Plus de réglages » reste. Il déplie, avec une animation (hauteur, fondu et léger glissement, 300 ms), un bloc arrondi (`bg-foreground/[0.05]`, 18 px). Ce bloc se divise en sections repliables, chacune avec son icône, son titre et un chevron, séparées par un filet fin :

| Section | Réglages |
| --- | --- |
| Polices | Police, police du livre |
| Espacement du texte | Interligne, largeur, disposition, colonnes |
| Couleur | Fond de lecture, couleur d'accent |
| Logo | Icône, avatar (si connecté) |
| Repères dans le texte | Renvois, audio des versets, versets révisés |
| Lecture | Mode focus, questions en lisant, réduire les animations |

- **Section ouverte :** son titre passe en orange.
- **Survol :** orange léger.
- **À l'ouverture de la feuille,** « Plus de réglages » est replié et toutes les sections sont fermées. Aucun réglage n'est retiré.
- **Poignée du curseur :** elle affiche la taille du texte, mise à jour pendant le glissement.
- **Taille du texte :** le curseur n'a plus de bordure. Sa piste pleine est un ton plus clair, et la partie remplie comme la poignée sont en orange.

### Schémas des options (2026-12-31, demande de l'utilisateur)

Les réglages sont nombreux. Partout où un dessin peut montrer l'effet d'un choix, celui-ci s'affiche en **carte illustrée** : un petit schéma au trait, avec son nom dessous. Le style vient de la maquette de l'utilisateur : une page sombre où le texte est figuré par des barres grises arrondies, avec trois points et un filet en haut.

| Réglage | Ce que montre chaque schéma |
| --- | --- |
| Thème | Page claire, page sombre, page coupée en deux (Système) |
| Interligne | Mêmes lignes, de plus en plus espacées |
| Largeur | Colonne de texte de plus en plus large |
| Fond de lecture | Page neutre, page sépia |
| Disposition | Paragraphe avec numéros dans le texte ; un verset par ligne ; texte sans numéros |
| Colonnes | 1, 2 ou 3 colonnes séparées par un filet |
| Renvois | Petits repères sur toutes les lignes ; seulement sur la ligne sélectionnée ; aucun |
| Audio des versets | Haut-parleur sur chaque ligne ; seulement sur la ligne sélectionnée ; aucun |
| Versets révisés | Repère sur chaque verset révisé ; seulement sur la ligne sélectionnée ; aucun |

- **Repères et ligne sélectionnée :** ils sont dessinés dans la couleur d'accent.
- **Carte :** fond un ton plus clair (`bg-foreground/[0.06]`), survol orange léger. La carte active est cerclée d'orange (`ring-2 ring-primary`), avec son nom en orange.
- **Grille :** 3 ou 4 cartes par ligne, selon le nombre de choix.
- **Pas de schéma pour les polices :** chaque nom s'écrit déjà dans sa police. Taille du texte, couleur, icône et avatar restent aussi sans schéma, puisqu'ils se montrent eux-mêmes.
- **Accessibilité :** le schéma est décoratif (`aria-hidden`). Le nom de l'option reste écrit sous chaque carte, et le choix garde `aria-pressed`.
- **Fichier :** `src/presentation/components/molecules/m-option-schema.tsx`.
