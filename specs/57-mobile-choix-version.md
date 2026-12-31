# Spec 57 — Choix de la version au style du dock, avec l'image de chaque Bible

> **Statut** : Livré (2026-12-31) · **Priorité** : 🟠 Moyenne · **Effort** : S · **Dépendances** : [spec 43](43-mobile-barre-du-haut.md) (choix de la version), [spec 44](44-mobile-dock-trois-zones.md) (dock)
>
> Suite de la [refonte mobile](42-refonte-mobile.md), demandée par l'utilisateur le 2026-12-31.

## 1. Objectif

Au téléphone, le choix de la version (pastille « BYM ▾ » en haut à droite) change de trois façons :
- le dock du bas s'efface pendant le choix ;
- la feuille « Version » prend l'apparence du dock ;
- chaque version montre l'image de sa Bible à gauche de sa description.

## 2. Valeur utilisateur

- **Une seule barre à la fois :** la feuille prend la place du dock au lieu de s'empiler dessus.
- **Un style commun :** elle ressemble aux autres outils du lecteur, le dock et la barre de sélection de verset.
- **Un repère visuel :** l'image aide à reconnaître chaque Bible.
- **Une mise en page stable :** une version sans image garde la même disposition grâce au rectangle gris.

## 3. Périmètre

- **Inclus :** la feuille « Version » du téléphone (`VersionSheetPicker`).
- **Exclu :**
  - les images elles-mêmes, que fournira l'utilisateur (voir §8) ;
  - le menu de version de l'ordinateur, qui ne change pas ;
  - le choix du livre.

## 4. Comportement

### 4.1 Le dock s'efface

| Moment | Dock du bas | Feuille « Version » |
| --- | --- | --- |
| On touche « BYM ▾ » | Glisse vers le bas et s'efface | Monte du bas, à la place du dock |
| On choisit une version, ou la comparaison | Revient | Se ferme |
| On touche le voile, Fermer ou Échap | Revient | Se ferme |

Les deux mouvements s'enchaînent sans se chevaucher :
- **À l'ouverture :** le dock glisse vers le bas (300 ms). La feuille monte du bas 220 ms après le toucher.
- **À la fermeture :** la feuille glisse vers le bas et s'efface (250 ms), puis le dock remonte. Le contenu reste affiché pendant la sortie.

La sortie est une capacité de `BottomSheet` (`onExited`, appelé une fois la feuille sortie de l'écran). Toutes les feuilles du bas en profitent.

### 4.2 Style repris du dock

- **Surface :** sombre et opaque (`SELECTION_SURFACE`), décollée des bords comme le dock (12 px), coins arrondis à 22 px.
- **Survol :** chaque version prend le fond orange léger (`bg-primary/10`), comme les boutons du dock.
- **Version active :** même fond, nom en orange, coche orange.
- **Textes :** sigle de la version en 11 px, comme les libellés du dock ; texte d'aide en 13 px.
- **« Comparer avec… » :** pastilles rondes un ton plus clair (`bg-foreground/[0.08]`), comme le centre du dock ; la version comparée est en orange.

### 4.3 Image de chaque Bible

```
┌──────────────────────────────────────┐
│ Version                          ✕   │
│ ┌────┐  Bible de Yéhoshoua…      ✓   │
│ │img │  BYM                          │
│ │    │  Et quelques jours après…     │
│ └────┘                               │
│ ┌────┐  Louis Segond 1910            │
│ │ ░░ │  LSG                          │
│ └────┘  Quelques jours après…        │
└──────────────────────────────────────┘
```

- **Image :** format de la Bible photographiée, 72 × 104 px, coins arrondis à 6 px, légère ombre portée.
- **Sans image :** un rectangle gris des mêmes dimensions (`bg-foreground/[0.08]`) prend sa place. Toutes les lignes gardent la même mise en page.
- **À droite :** nom de la version (17 px, semi-gras), sigle (11 px), puis sa présentation en 13 px gris : traducteur, édition, droits (`about` dans `bible-versions.ts`). Le nom domine, la présentation reste discrète.
- **Plus de verset cité** (décision du 2026-12-31) : la feuille présente les versions, elle ne compare plus un verset. La ligne « Le même verset, … dans chaque version » est retirée.
- **Espacement :** 8 px entre deux versions. Un trait fin (`border-white/[8%]`) sépare la liste de « Comparer avec… ».
- **BYM :** la couverture vient d'une photo de l'utilisateur. Elle était coupée à gauche et en haut : on a recadré à l'intérieur des coutures, puis redessiné un bord régulier tout autour (surpiqûre, coins arrondis, léger relief), et exporté en `bym.webp` de 360 × 519 px.

## 5. Accessibilité

- **Image :** son texte alternatif est « Couverture : {nom de la version} ». Le rectangle gris est décoratif (`aria-hidden`).
- **Dock caché :** pendant le choix, il sort du parcours au clavier (`inert`, `aria-hidden`).
- **Choix :** chaque version garde `aria-pressed`. La feuille garde le piège du focus et la fermeture par Échap.

## 6. Technique

- `m-version-picker.tsx` : il signale l'ouverture par l'événement `bym:dock-away` (`detail: { open }`), et rend la feuille et les lignes au style du dock.
- `m-reader-dock.tsx` : il écoute `bym:dock-away` et s'efface tant que la feuille est ouverte.
- `src/shared/constants/version-images.ts` (nouveau) : liste des versions qui ont une image.
- `public/versions/` (nouveau) : une image par version, nommée `{id}.webp` (`bym.webp`, `lsg.webp`, `darby.webp`). Une version absente de la liste affiche le rectangle gris, sans requête réseau.

## 7. Critères d'acceptation

- [ ] Au téléphone, ouvrir le choix de la version fait disparaître le dock, qui revient à la fermeture.
- [ ] La feuille a la surface sombre, les coins arrondis, les survols et les couleurs du dock.
- [ ] Chaque version montre un rectangle gris de 72 × 104 px à gauche de sa description tant qu'elle n'a pas d'image.
- [ ] Une image déposée dans `public/versions/` et déclarée s'affiche à la place, aux mêmes dimensions.
- [ ] Sur ordinateur, le choix de la version ne change pas.
- [ ] Types, contrôle d'architecture, CHANGELOG et construction passent.

## 8. Questions ouvertes

- **Images :** toutes fournies.
  - **BYM :** photo de l'utilisateur.
  - **Segond 1910 :** page de titre de l'édition de Paris, 1910, page 5 de [La Sainte Bible, trad. Segond, éd. 1910](https://commons.wikimedia.org/wiki/File:La_Sainte_Bible,_trad._Segond,_ed._1910.djvu).
  - **Darby 1885 :** page de titre de l'édition de La Haye, 1885-88, page 3 de [Darby – La sainte Bible, édition de 1885-88](https://commons.wikimedia.org/wiki/File:Darby_-_La_sainte_Bible,_%C3%A9dition_de_1885-88.pdf).
  - Les deux scans sont dans le domaine public (Wikimedia Commons). Ils sont recadrés au format livre, l'encre teintée sur un papier crème, avec un double filet et des coins arrondis. Le tampon de numérisation a été retiré.
