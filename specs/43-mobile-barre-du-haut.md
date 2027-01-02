# Spec 43 — Barre du haut : la version remplace la roue

> **Statut** : Livré (2026-12-31) · **Priorité** : 🔴 Haute · **Effort** : S · **Dépendances** : spec 12 (dock), spec 51 (réglages)
>
> Modification **M1** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

La barre du haut dit ce qu’on lit : le livre, le chapitre et la version.

## 2. Valeur utilisateur

La version lue est visible et modifiable en un toucher, sans chercher dans un menu.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : les réglages eux-mêmes ([spec 51](51-mobile-reglages.md)).

## 4. Comportement et écrans

**Aujourd’hui**

```text
+------------------------------------+
| [r]      < Marc 2 v >       (roue) |
+------------------------------------+
| Markos (Marc)                  > i |
| Chapitre 2                         |
| 1 Texte du verset... (son)         |
| 2 Texte du verset... (son)         |
|                                    |
| ( BYM v | hist | Aa | ... | loupe )|
+------------------------------------+
```

**Demain**

```text
+------------------------------------+
| [r]        Marc 2 v          BYM v |
+------------------------------------+
| 2  Marc                        > i |
|    Chapitre 2                      |
| 1 Texte du verset...               |
| 2 Texte du verset...               |
|                                    |
| (Carnet)( <  Rechercher  > )( Aa ) |
+------------------------------------+
```

- Déplacer le sélecteur de version du dock vers le haut à droite. Son menu garde « Version » et « Comparer avec… ».
- Retirer la roue. Son contenu va dans [M9](51-mobile-reglages.md).
- Retirer les flèches de chapitre du haut. Elles vont dans le dock ([M2](44-mobile-dock-trois-zones.md)).
- Garder « Écouter le chapitre » et « Infos » à côté du titre.
- ~~Afficher le numéro de chapitre en très grand, à gauche du titre.~~ Retiré le 2026-12-31 à la demande de l'utilisateur : l'en-tête garde sa présentation d'origine.

## 5. Fichiers à modifier

- `src/presentation/components/organisms/o-reader-topbar.tsx`
- `src/presentation/components/molecules/m-book-chapter-selector.tsx`
- `src/presentation/components/molecules/m-version-picker.tsx`

## 6. Critères d'acceptation

- [ ] La version lue est affichée en haut à droite ; la toucher ouvre le choix
- [ ] La roue a disparu, et les flèches de chapitre sont dans le dock
- [ ] Aucun réglage actuel n’a disparu

## 7. Décisions

- **Téléphone seulement** (sous le point de rupture `md`). Sur ordinateur, la roue, les flèches du haut et la version dans le dock restent comme avant.
- La pastille de version a les mêmes proportions (hauteur, taille du texte) que le sélecteur de livre du centre.
- Le choix de version s'ouvre dans une feuille du bas (`m-bottom-sheet`). Le verset cité est le premier visible sous la barre, ou le verset 1.
- Le contenu de la roue passe dans « Texte et affichage » ([spec 51](51-mobile-reglages.md)), et les flèches dans le dock ([spec 44](44-mobile-dock-trois-zones.md)).

- **Collée en haut (2026-12-31)** : à la demande de l'utilisateur, la barre n'a plus de marge au-dessus (`top-0`, seule la zone sûre du téléphone). Logo, livre et version s'alignent en haut ; un doodle plus haut déborde vers le bas. Voile ramené à 72 px.
- **Petite marge en haut (2027-01-01)** : à la demande de l'utilisateur, les éléments ne sont plus collés au bord : 12 px de marge au-dessus, en plus de la zone sûre du téléphone. Voile porté à 84 px (92 px sur ordinateur).
- **Plus de texte au-dessus de la barre (2027-01-01)** : l'utilisateur voyait le texte défiler entre le bord de l'écran et la barre sur iPhone. La page part désormais du bord de l'écran (`viewport-fit=cover`) ; la barre compense par une marge intérieure égale à la zone sûre (barre d'état, encoche), et son voile couvre cette zone en plus de ses 84 px. Les éléments restent à la même place.
- **Barre d'état unie sur Safari iOS 26 et suivants (2027-01-02)** : le texte restait visible derrière l'heure. Dans Safari, la zone sûre vaut 0 et la page est peinte sous la barre d'état, hors de portée des éléments fixes ; Safari y prolonge la couleur du premier élément fixe du haut. Un bandeau uni (zone sûre + 12 px) est donc posé au-dessus des boutons. Il doit rester un élément `fixed` à part, pleine largeur, opaque, sans flou, toujours affiché (mode focus compris) et cliquable : la palette de recherche, calque plein écran invisible, fait ignorer à Safari les éléments `pointer-events-none`. Il suit la teinte sépia.
- **Boutons en léger gris en thème sombre (2027-01-02)** : à la demande de l'utilisateur, les boutons du haut se détachent du fond sombre (`TOPBAR_PILL_DARK`, le ton des pastilles du dock), sur téléphone et ordinateur. Thème clair inchangé.
