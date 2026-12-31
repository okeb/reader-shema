# Spec 53 — Bouton « i » : le livre, les personnages et les scènes

> **Statut** : Proposé · **Priorité** : 🟠 Moyenne · **Effort** : M (technique) + éditorial · **Dépendances** : fiche de livre existante ; doctrine 00
>
> Modification **M11** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

**Aujourd’hui :** le « i » ouvre une fiche du livre en texte de 11 px, identique à tous les chapitres. **Demain :** un panneau à deux onglets, dont le second change à chaque chapitre.

## 2. Valeur utilisateur

Le lecteur sait qui parle et où se passe la scène, sans quitter le texte.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : un résumé du chapitre.

## 4. Comportement et écrans

```text
ONGLET LIVRE
+------------------------------------+
| Marc 2                            X|
| ( [Livre] | Personnages et scènes )|
|                                    |
| Auteur  Marc, proche de Pierre     |
| Date    Environ 68 après J.-C.     |
| Thème   Le Serviteur               |
|                                    |
| Introduction du livre...           |
|                                    |
| Plan du chapitre 2                 |
|  1   Guérison d'un paralytique     |
| 13   Appel de Lévi                 |
| 18   La question du jeûne          |
| 23   Les épis du sabbat            |
+------------------------------------+

ONGLET PERSONNAGES ET SCÈNES
+------------------------------------+
| Marc 2                            X|
| ( Livre | [Personnages et scènes] )|
|                                    |
| Qui parle                          |
| (Jésus) (Les scribes) (La foule)   |
| (Les pharisiens) (Des gens)        |
|                                    |
| Où                                 |
| +--------------+  +--------------+ |
| | Capernaüm    |  | Bord de mer  | |
| | verset 1     |  | verset 13    | |
| +--------------+  +--------------+ |
| | Chez Lévi    |  | Champs de blé| |
| | verset 15    |  | verset 23    | |
| +--------------+  +--------------+ |
+------------------------------------+
```

- Le panneau s’ouvre sur « Livre », puis sur le dernier onglet choisi.
- Le plan reste une simple liste : numéro de verset et titre. Toucher une ligne y mène.
- « Qui parle » n’affiche que des noms, en boutons. « Où » affiche deux cartes par ligne : un dessin, le lieu, le verset. Toucher une carte mène au verset.
- Texte de 16 px environ, cibles de 44 px au moins.

Toucher un nom ferme le panneau et colore ses paroles dans le texte. Le reste passe en gris.

```text
+------------------------------------+
| 8 Jésus... leur dit :              |
| [Pourquoi avez-vous de telles      |
| pensées dans vos coeurs ?]         |
| 9 [Lequel est le plus aisé...]     |
|                                    |
| +--------------------------------+ |
| | 2  Paroles de     (^) (v)   X | |
| | 3  Jésus                       | |
| +--------------------------------+ |
+------------------------------------+
```

- La barre remplace le dock. Elle dit « Paroles de », « Pensées de » ou « Citation de », puis le nom.
- Quand une flèche est disponible, son trait est orange et le fond du bouton reste sombre. Le lecteur d’écran annonce « Passage 2 sur 6 ». Des versets qui se suivent forment un seul passage.
- Tout à gauche de la barre, avant « Paroles de », un rouleau montre le numéro du passage en grand (24 px). Le précédent et le suivant dépassent en haut et en bas, à 58 % de la taille et estompés.
- Au toucher d’une flèche, le rouleau glisse d’un cran en 0,38 s : le numéro qui arrive au centre grossit, l’autre rapetisse. Si le téléphone réduit les animations, le numéro change sans bouger.
- Au premier passage, la flèche du haut est grisée ; au dernier, celle du bas. Pas de boucle.
- Avec un seul passage, ni flèches ni numéro.
- Aucune étiquette n’est ajoutée dans le texte. La croix ou Échap rend la lecture normale.

**Règles pour ceux qui remplissent les données**

- Quand le texte ne dit pas qui parle, écrire « Des gens » (Marc 2:18), sans trancher.
- Une parole intérieure est une pensée (Marc 2:7).
- Une parole dite par deux groupes s’allume avec l’un comme avec l’autre (Marc 2:16). La barre nomme alors les deux.
- Sans lieu ou sans personnage, la partie ne s’affiche pas. Sans les deux, l’onglet disparaît.
- Chaque chapitre est relu par une personne avant sa mise en ligne.

**Données par chapitre :** le plan, les lieux (nom, dessin, verset) et les paroles (nom, type, verset, début et fin). Les positions dépendent de la traduction : à saisir pour chaque version. Sans elles, colorer le verset entier.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-book-info-panel.tsx`
- `src/presentation/components/organisms/o-reader-content.tsx`
- `src/domain/entities/book-info.entity.ts`
- `src/presentation/hooks/use-book-info.ts`

## 6. Critères d'acceptation

- [ ] En Marc 2, toucher « Jésus » colore ses paroles ; seule la flèche du bas est orange au premier passage
- [ ] « La foule » en Marc 2 n’affiche ni flèches ni numéro
- [ ] En Marc 2:16, le passage s’allume avec les scribes comme avec les pharisiens

## 7. Questions ouvertes

- **Personnages et lieux :** qui remplit et relit les chapitres, et par quel livre commencer ?
