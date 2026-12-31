# Spec 44 — Dock : cinq boutons deviennent trois zones

> **Statut** : Proposé · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : spec 12 (dock contextuel, modifiée ici)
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

## 7. Questions ouvertes

Aucune à ce jour.
