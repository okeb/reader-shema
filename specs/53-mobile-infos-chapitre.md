# Spec 53 — Bouton « i » : le livre, les personnages et les scènes

> **Statut** : En cours (Marc, Aggée, Ruth, Jonas **et Luc** prêts, textes à relire ; vérification automatique en place — évangiles restants : Matthieu, Jean) · **Priorité** : 🟠 Moyenne · **Effort** : M (technique) + éditorial · **Dépendances** : fiche de livre existante ; doctrine 00
>
> Modification **M11** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

**Aujourd’hui :** le « i » ouvre une fiche du livre en texte de 11 px, identique à tous les chapitres. **Demain :** un panneau à deux onglets, dont le second change à chaque chapitre.

## 2. Valeur utilisateur

Le lecteur sait qui parle et où se passe la scène, sans quitter le texte.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile, et la page d’un lieu (§ 4.2).
- **Exclu** (pour cette itération) : un résumé du chapitre ; une carte que l’on déplace ou agrandit ; des photos ; une page par personnage.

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
| Lieux à découvrir                  |
| +--------------+  +--------------+ |
| | Capernaüm    |  | Mer de       | |
| |              |  | Galilée      | |
| | verset 1     |  | verset 13    | |
| +--------------+  +--------------+ |
|                                    |
| Autres scènes                      |
| 15   Chez Lévi, à table            |
| 23   Des champs de blé             |
+------------------------------------+
```

- Le panneau s’ouvre sur « Livre », puis sur le dernier onglet choisi.
- Le plan reste une simple liste : numéro de verset et titre. Toucher une ligne y mène.
- « Qui parle » n’affiche que des noms, en boutons. « Lieux à découvrir » affiche deux cartes par ligne : un dessin, le lieu, le verset. Toucher une carte ouvre la page du lieu (§ 4.2).
- « Autres scènes » est une simple liste, pour les endroits sans page (une maison, des champs). Toucher une ligne mène au verset.
- Texte de 16 px environ, cibles de 44 px au moins.
- **Sources** : en bas de l'onglet « Personnages et scènes », la liste « Pour vérifier, et aller plus loin ». Chaque ligne est un renvoi interne (elle ouvre le verset) ou un lien externe (nouvel onglet). Le livre renseigné fournit son champ `sources`, commun à tous ses chapitres ; `scenes:check` exige https et vérifie chaque renvoi dans les trois textes.

Toucher un nom ferme le panneau et éclaire ses paroles dans le texte, sans trait ni fond :

- le passage en cours est en pleine lumière (couleur normale du texte) ;
- les autres paroles du même personnage sont en demi-teinte ;
- le reste du texte est très estompé.

La lumière glisse d'un passage à l'autre. À la fermeture, elle revient sur tout le texte en 0,3 s, sans que le texte disparaisse.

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

**Données par chapitre** (`src/shared/constants/chapter-scenes/<livre>.ts`) : les lieux, les autres scènes et les paroles. Le plan vient des intertitres du texte, il n'est pas à saisir. **Marc est le modèle** pour les autres livres.

Une parole est bornée par ses premiers et derniers mots, version par version, et non par des positions : une révision du texte ne décale rien. Si ces mots ont changé, le verset entier s'allume.

### 4.2 La page d’un lieu

```text
+------------------------------------+
| < Marc 2                          X|
| Capernaüm                          |
| Village de pêcheurs, sur la rive   |
| nord de la mer de Galilée          |
| +--------------------------------+ |
| |          o Capernaüm           | |
| |  Magdala o (  mer de  )        | |
| | Tibériade o( Galilée  )        | |
| | o Nazareth                     | |
| +--------------------------------+ |
| Emplacement largement accepté      |
| Lire le passage, Marc 2:1          |
|                                    |
| Dans la Bible                      |
| Nommé dans 16 versets              |
| Jésus s'y installe   Matthieu 4:13 |
| Il y enseigne           Marc 1:21  |
|                                    |
| Ce qu'on en sait                   |
| Son nom veut dire...               |
|                                    |
| Pour aller plus loin               |
| Capharnaüm                      [>]|
| Wikipédia, en français             |
+------------------------------------+
```

- La page remplace le panneau. La flèche, avec le nom du chapitre, revient à l’onglet « Personnages et scènes ». La croix rend la lecture.
- **La fiabilité est toujours écrite** : emplacement connu, largement accepté, discuté ou inconnu. Un lieu inconnu, comme Éden, n’a pas de carte.
- **Dans la Bible** : trois à six moments importants, chacun avec sa référence, qui ouvre le passage. Pas la liste de tous les versets.
- **Ce qu’on en sait** : deux ou trois faits courts. Ce qui est établi, ce qui vient d’une tradition et ce qu’on ignore sont dits séparément.
- **Pour aller plus loin** : deux ou trois liens, le français d’abord. Chacun dit le site et la langue, et s’ouvre dans un nouvel onglet (`rel="noopener"`).
- Un lieu nommé qui n’a pas encore de page reste dans « Autres scènes ».

**Données d’un lieu** (`src/shared/constants/places.ts`, un seul fichier pour tous les chapitres) : identifiant, nom, autres noms, phrase courte, fiabilité, position, moments, faits, liens. Un chapitre désigne le lieu par son identifiant : la page de Capernaüm n’est écrite qu’une fois.

**Carte** : un SVG préparé à l’avance, sans service de carte ni appel au réseau. Positions et tracés viennent de [Bible Geocoding Data](https://github.com/openbibleinfo/Bible-Geocoding-Data) (OpenBible, CC BY 4.0) et, pour l’eau, d’OpenStreetMap (ODbL). Créditer les deux sous la carte et sur la page `credits`.

**Pour commencer** : Capernaüm, la mer de Galilée, le Jourdain et Éden, déjà rédigés dans le prototype et à relire.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-book-info-panel.tsx`
- `src/presentation/components/organisms/o-reader-content.tsx`
- `src/domain/entities/book-info.entity.ts`
- `src/presentation/hooks/use-book-info.ts`
- `src/shared/constants/places.ts` (nouveau)
- `src/presentation/components/molecules/m-place-page.tsx` (nouveau)
- `app/[locale]/(info)/credits/page.tsx` (crédits de la carte)

## 6. Critères d'acceptation

- [ ] En Marc 2, toucher « Jésus » éclaire ses paroles, sans trait ni fond ; seule la flèche du bas est orange au premier passage
- [ ] Fermer les paroles (croix ou Échap) ne fait pas clignoter le texte
- [ ] « La foule » en Marc 2 n’affiche ni flèches ni numéro
- [ ] En Marc 2:16, le passage s’allume avec les scribes comme avec les pharisiens
- [ ] En Marc 2, toucher « Capernaüm » ouvre sa page ; la flèche revient au même onglet
- [ ] Toucher « Chez Lévi » mène au verset 15
- [ ] La page d’Éden dit « Emplacement inconnu » et n’a pas de carte
- [ ] Toucher « Marc 1:21 » dans une page de lieu ouvre ce verset
- [ ] La page d’un lieu s’affiche hors connexion, liens compris (seule leur ouverture demande le réseau)

## 7. Questions ouvertes

- **Personnages et lieux :** qui remplit et relit les chapitres, et par quel livre commencer ?

## 8. Suivi des livres

Le pipeline, testé avec Aggée (2 chapitres, pilote du déploiement) :

1. rédaction du brouillon `<livre>.ts` (IA, mêmes règles que Marc : ne jamais trancher quand le texte ne dit pas qui parle ; `pretres` et `peuple` en groupes génériques) ;
2. **vérification automatique** : `npm run scenes:check` (scripts/check-chapter-scenes.ts) — chaque ancre doit se retrouver dans le verset de sa version (BYM, LSG, Darby) avec la normalisation exacte du runtime ; locuteurs, lieux et sources doivent exister (renvois internes vérifiés dans les trois textes, liens https) ;
3. branchage dans `LOADERS` (`src/shared/constants/chapter-scenes/index.ts`) ;
4. relecture dans l'app, puis cochage ci-dessous.

| Livre | Données | Ancres (`scenes:check`) | Relecture |
|---|---|---|---|
| Marc | prêt | ✓ (11 ancres LSG obsolètes corrigées 2027-01) | à relire |
| Aggée | prêt (pilote) | ✓ | à relire |
| Ruth | prêt | ✓ | à relire |
| Jonas | prêt (psaume ch. 2, versifications différentes entre LSG et les autres) | ✓ | à relire |
| Luc | prêt (24/24 : de la Nativité à l'ascension) | ✓ | à relire |

Règle des cartes de lieu : les **lieux nommés par le texte** d'abord. Le décor certain mais non nommé passe sinon par les scènes du panneau et les moments de la page du lieu. **Exception documentée** : une carte peut être ajoutée quand le lieu de l'action est certain (tout le livre ou tout le chapitre s'y passe) ; la justification se met dans l'en-tête du fichier du livre. Premier cas : Aggée — tout le livre est prononcé au temple, à Yeroushalaim (520 av. J.-C., deuxième année de Darius Iᵉʳ), cartes liées à 1:4 et 2:3.

Le check a révélé que les ancres LSG de Marc avaient été écrites pour un ancien texte (artefacts Strong `(5737)`, mots collés) ; la db actuelle est nettoyée. Le garde-fou est désormais le premier maillon obligatoire de l'ajout d'un livre.

