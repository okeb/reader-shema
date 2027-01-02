# Spec 44 — Dock : cinq boutons deviennent trois zones

> **Statut** : Livré (2026-12-31) · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 12 (dock contextuel, modifiée ici)
>
> Modification **M2** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Le dock contient Carnet, une zone centrale et Aa.

## 2. Valeur utilisateur

Les gestes les plus fréquents (chercher, tourner la page) sont au centre, sous le pouce.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : les actions sur un verset sélectionné ([spec 47](47-mobile-panneau-verset.md)).

## 4. Comportement et écrans

| Bouton actuel | Devient |
| --- | --- |
| BYM | Haut à droite ([M1](43-mobile-barre-du-haut.md)) |
| Historique | « Lus récemment » dans la recherche ([M4](46-mobile-recherche-par-mot.md)) |
| Aa | Reste, à droite, avec le libellé « Texte » |
| ••• | « Carnet », à gauche, avec son libellé ([M6](48-mobile-carnet.md)) |
| Loupe | « Rechercher », au centre, entre les flèches de chapitre |

- Le dock s’efface quand on descend dans le texte. Il revient dès qu’on remonte, et toujours en fin de chapitre.
- Chaque zone tactile mesure au moins 44 px. Exception à trancher : les flèches font 40 px de large dans le prototype.
- Le dock respecte la zone de sécurité du bas de l’écran (`safe-area-inset-bottom`).
- La flèche du premier ou du dernier chapitre est grisée.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-reader-dock.tsx`
- `src/presentation/components/molecules/m-dock-overflow.tsx`

## 6. Critères d'acceptation

- [ ] Le balayage change de chapitre sans gêner le geste « retour »
- [ ] Le dock s’efface en descendant et revient en remontant

## 7. Décisions

- **Téléphone seulement** (sous `md`). Le dock d'ordinateur et la barre d'actions de la sélection tactile ne changent pas.
- **Flèches à 44 px** de large, pas 40 px comme dans le prototype.
- **Carnet, en attendant la [spec 48](48-mobile-carnet.md)** : il ouvre le menu Signets, Mes notes, Favoris, et Historique, qui quitte le dock. « Lus récemment » dans la recherche viendra avec la [spec 46](46-mobile-recherche-par-mot.md).
- **Style (2026-12-31, demande de l'utilisateur)** : le dock reprend la barre de sélection de verset. Il partage la même surface sombre (`DOCK_BAR`), les mêmes boutons icône + libellé de 11 px (`DOCK_ACTION_BTN`, `DOCK_ACTION_LABEL`) et la même entrée (`animate-fade-in-up`). Les styles vivent dans `a-floating-button`. Il compte cinq boutons : Carnet, Précédent, Rechercher, Suivant, Texte (icône `hugeicons:text-font`). Le menu Carnet (`m-dock-carnet`) reprend celui de « Plus ». En fin de chapitre, « Suivant » passe en couleur d'accent.
- **Zone centrale (2026-12-31, demande de l'utilisateur)** : ‹ Rechercher › sont de nouveau réunis dans une pastille ronde (`bg-foreground/[0.08]`, `flex-[3]`). Les flèches sont à l'intérieur, comme dans l'ancien sélecteur de chapitre du haut : ronds de 44 px, icône dans la couleur d'accent. La loupe et « Rechercher » sont côte à côte (14 px, semi-gras). Au survol, les cinq boutons du dock prennent `bg-primary/10` ; la barre de sélection de verset garde son survol d'origine.
- **Survol de « Rechercher » (2027-01-02, demande de l'utilisateur)** : la teinte orange remplit toute la pastille centrale, chevrons compris, au lieu de dessiner une pilule dans la pilule. Chaque flèche garde son rond.
- **Sans bordure (2026-12-31, demande de l'utilisateur)** : le dock garde sa surface sombre, sans le filet clair de `SELECTION_SURFACE` (`DOCK_BAR` ajoute `border-0`). La barre de sélection de verset partage cette surface en mode cluster.
- **Pilule (2026-12-31, demande de l'utilisateur)** : le dock du téléphone est arrondi en pilule (`rounded-full`). Carnet et Texte sont des ronds de 56 px (`w-14`), concentriques avec ses bouts (6 px de marge) ; leur survol est donc rond. La zone centrale prend le reste de la largeur.
- Masquage au défilement : `use-hide-on-scroll`. Le dock revient aussi près du bas de la page et quand le focus y entre.
