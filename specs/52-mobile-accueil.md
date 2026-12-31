# Spec 52 — Accueil : lire tout de suite, ou reprendre

> **Statut** : Livré sur develop (2026-12-31) · première visite en ligne (0.13.0), retour en ligne avec la version 0.14.0 · **Priorité** : 🔴 Haute · **Effort** : M · **Dépendances** : specs 04, 13, 16, 18 ; doctrine 00 ; lot 0 ([spec 42](42-refonte-mobile.md))
>
> Modification **M10** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Toucher le logo ouvre l’un de deux accueils : la première visite donne envie de lire, le retour montre où l’on en était.

## 2. Valeur utilisateur

Le nouveau lecteur voit un texte, pas un logo. Celui qui revient retrouve sa page.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : les comptes de jours et les félicitations (doctrine 00).

## 4. Comportement et écrans

**Aujourd’hui**

```text
+------------------------------------+
| [r]                                |
| Shema Reader               (theme) |
| +--------------------------------+ |
| |     Commencer la lecture       | |
| |            Jean 1              | |
| |          continuer >           | |
| +--------------------------------+ |
|        Choisir un passage v        |
| (    Favoris    |    Signets     ) |
+------------------------------------+
```

Le logo et le titre prennent près de la moitié de l’écran. La carte dit à la fois « commencer » et « continuer ». Après une lecture de Marc 2, elle proposait toujours Jean 1.

**Première visite**

```text
+------------------------------------+
| [r] Shema Reader                   |
|                                    |
| Qu'avez-vous envie de lire ?       |
| [LE DÉBUT] [ Guérison ] [Question] |
|                                    |
| UNE PHRASE DU TEXTE,               |
| EN TRÈS GRAND.                     |
| Marc 1:1, version affichée         |
| [ Lire Marc 1                 -> ] |
+------------------------------------+
| Chercher un passage             -> |
| Choisir un chapitre             -> |
| Pourquoi les Bibles diffèrent   -> |
+------------------------------------+
```

- Chaque envie change aussitôt la phrase et le bouton « Lire ».
- « Lire » ouvre le chapitre, sur le verset montré, signalé deux secondes.
- La phrase vient de la version par défaut du site, la BYM aujourd’hui.
- Le dock n’apparaît pas sur cet écran.
- Il cesse de s’afficher dès le premier passage ouvert.

« Pourquoi les Bibles diffèrent » ouvre un second écran, qui montre le même verset dans deux versions, puis le mot grec.

```text
+------------------------------------+
| Pourquoi deux Bibles ne disent     |
| pas le même mot ?                  |
|                                    |
| Mon enfant, tes péchés             |
| sont [pardonnés].                  |
|                                    |
| [ SEGOND ]  [ BYM ]  [ Grec ]      |
+------------------------------------+
```

**Au retour**

```text
+------------------------------------+
| [r]                          BYM v |
| +--------------------------------+ |
| | Reprendre                    2 | |
| | Marc 2, verset 13           -> | |
| +--------------------------------+ |
| | Étude en cours       3 versets | |
| | Le pardon              3 notes | |
| +--------------------------------+ |
| | Vous aviez surligné            | |
| | Texte du verset...             | |
| +--------------------------------+ |
| Choisir un chapitre             -> |
|                                    |
| (Carnet)(    Rechercher    )( Aa ) |
+------------------------------------+
```

| Bloc | Contenu | Au toucher |
| --- | --- | --- |
| Reprendre | Premier verset visible à la dernière lecture, avec son intertitre | Ouvre le chapitre à ce verset |
| Étude en cours | Dernière étude ouverte, nombre de versets et de notes | Ouvre l’étude |
| Vous aviez surligné | Un verset surligné, qui change chaque jour, sur fond neutre : seules ses lignes sont colorées | Ouvre le passage |
| Choisir un chapitre | Remplace « Choisir un passage » | Ouvre la liste des livres et chapitres |

- Un bloc sans contenu ne s’affiche pas.
- Le dock est celui de la lecture, sans les flèches de chapitre.
- Retirer les boutons Favoris et Signets : le carnet les remplace. Rediriger `/favorites` vers l’étude « Favoris », et `/read?signets=1` vers le carnet.
- Retirer le bouton de thème, présent dans les réglages ([M9](51-mobile-reglages.md)).
- Garder les liens du pied de page : à propos, mentions légales, confidentialité, crédits, révisions du texte, signaler un problème.
- Garder le logo doré pour l’icône de l’application.

## 5. Fichiers à modifier

- `src/presentation/components/organisms/o-home.tsx`

## 6. Critères d'acceptation

- [x] Un nouveau visiteur voit « Qu’avez-vous envie de lire ? », puis plus après son premier passage
- [x] « Reprendre » ramène au bon verset, même après avoir fermé le site
- [x] Sans étude ni surlignage, l’accueil ne montre aucun bloc vide

## 7. Décisions

- **Ordinateur :** non. La refonte vaut pour le téléphone seulement (sous `md`) ; l'ordinateur garde l'accueil actuel.
- **Passages de la première visite :** « Le début » Marc 1:1, « Une prière » Psaumes 23:1, « Sagesse » Proverbes 3:5. Le texte vient de la version par défaut du site (BYM).
- **Ouverture du site :** la racine mène toujours à l'accueil.
- **Doodles :** le doodle du jour prend la place du logo, en haut à gauche, sur l'accueil comme dans la barre du lecteur.
- **Première visite** (`o-first-visit.tsx`) : affichée quand il n'y a ni position de lecture ni historique ; elle disparaît après le premier passage ouvert. « Pourquoi les Bibles diffèrent » montre Marc 2:5 en Segond et en BYM, le mot traduit surligné, puis le mot grec G863.
- **Verset signalé :** « Lire » ouvre le chapitre avec `?v=`, qui garde le verset signalé comme le reste du lecteur, et non deux secondes seulement.
- **Au retour** (`o-home-return.tsx`, téléphone, livré le 2026-12-31) : en haut, le logo (ou le doodle) et la version. Puis des cartes au style du dock, chacune masquée sans contenu :
  - **Reprendre** : livre, chapitre et verset lus, avec l'intertitre de la section (spec 56) ; ouvre le chapitre à ce verset. Le numéro du chapitre s'affiche en grand, dans l'accent ;
  - **Étude en cours** : la dernière étude ouverte dans le carnet, sinon la dernière modifiée, avec ses nombres de versets et de notes ; ouvre l'étude dans le carnet ;
  - **Vous aviez surligné** : un verset surligné de la version lue, qui change chaque jour, seules ses lignes colorées ; ouvre le passage ;
  - **Choisir un chapitre**, puis **Lus récemment** (six passages de l'historique).
  Le dock est celui de la lecture sans les flèches : Carnet (ouvre le carnet dans la lecture), Rechercher, Texte. Pas de bouton de thème ni de boutons Favoris et Signets. Sur ordinateur, « Reprendre » rouvre aussi le verset lu, et « Signets » devient « Mon carnet ».
