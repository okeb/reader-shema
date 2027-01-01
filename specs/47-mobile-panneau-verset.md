# Spec 47 — Panneau du verset : comprendre, surligner, garder

> **Statut** : Livré sur develop (2026-12-31), en ligne avec la version 0.14.0 · **Priorité** : 🔴 Haute · **Effort** : L · **Dépendances** : specs 08, 09, 10, 11, 12, 30 ; [spec 56](56-mobile-reprise-donnees-etudes.md)
>
> Modification **M5** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Toucher un verset remplace déjà le dock par une barre d’actions, sur écran tactile seulement. Cette barre met cinq actions au même niveau et cache Signet et Surligner derrière « Plus ». Elle devient un panneau à trois groupes.

## 2. Valeur utilisateur

Les outils se rangent selon la question du lecteur, et aucun n’est caché derrière « Plus ».

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : les modes Lecture, Étude, Prêche.
- **Ordinateur aussi** (décision du 2026-12-31) : la pilule flottante reprend les trois groupes.

## 4. Comportement et écrans

**Aujourd’hui**

```text
+------------------------------------+
| Marc 2:5 · 1 verset  Désélectionner|
+------------------------------------+
| Partager Favori Héb/Grec Note Plus |
|                                 |  |
|                    Signet <-----+  |
|                    Surligner <--+  |
+------------------------------------+
```

**Demain**

```text
+------------------------------------+
| ...                                |
| 5 [Verset sélectionné, souligné]   |
| ...                                |
+------------------------------------+
| Marc 2:5                copier   X |
|                                    |
| Comprendre                         |
| [ α Grec ] [ Comparer ] [ Renvois ]|
|                                    |
| Surligner          (j) (v) (b) (r) |
+------------------------------------+
| Garder         [ Noter ] [ Étude ] |
+------------------------------------+
```

**Sélection**

- Un toucher sélectionne le verset, un second le retire. Toucher d’autres versets les ajoute.
- Le titre suit la sélection : « Marc 2:4-5 », ou « Marc 2:3, 5 » si les versets sont séparés.
- Le texte remonte si le panneau cache le verset touché.
- Changer de chapitre ou toucher X vide la sélection et rend le dock.

**Actions**

| Action | Effet |
| --- | --- |
| Grec (ou Hébreu), Comparer, Renvois | Chacun ouvre directement son contenu, sans onglets |
| Une couleur | Surligne, puis ferme le panneau |
| La couleur déjà active | Retire le surlignage |
| Noter | Ouvre la note du passage, ou une note vide, avec le verset rappelé au-dessus |
| Étude | Ouvre la liste des études à cocher, et un champ pour en créer une |
| Copier | Copie le texte, la référence et la version |

- Les pastilles n’ont pas de nom visible. Chacune porte un nom pour les lecteurs d’écran, et une coche quand elle est active.
- Si les versets choisis ne se suivent pas, « Noter » s’efface et « Étude » reste. Cette règle n’est pas encore dans le prototype.
- « Verset révisé » garde son icône dans le texte.
- L’audio d’un verset ne s’affiche que sur le verset sélectionné : c’est l’option « Sélection », qui devient le réglage par défaut.
- **Grec ou Hébreu :** montre les mots d’origine sous ce verset ([M13](55-mobile-mots-origine.md)). Ne pas l’appeler « Langue » : on le confondrait avec la langue de l’application.
- **Comparer :** le verset dans chaque version, avec les mots différents surlignés dans les autres et soulignés dans la version lue. Le texte original (Hébreu/Grec, spec 35) peut s'afficher en tête du verset — toggle persisté — et les mots s'apparient au toucher : toucher un mot, source ou traduit, allume, dans toutes les lignes (les autres versions et le texte original), le kᵉ occurrence du même code Strong et ouvre sous le verset sa **définition** (translittération, morphologie, définition ; re-tap referme). La comparaison ignore les majuscules, les accents et la ponctuation.
- **Renvois :** la référence et le texte complet de chaque passage lié.

**À garder de l’existant**

- « Partager » : copier le verset, copier le lien, partager. L’icône « copier » du schéma ouvre ce menu.
- Les six couleurs de `HIGHLIGHT_COLORS`. Le prototype n’en montre que quatre : vérifier que six pastilles tiennent sur 320 px.
- Sur ordinateur, la pilule flottante reprend les mêmes trois groupes.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-verse-actions.tsx`
- `src/presentation/components/molecules/m-bookmark-picker.tsx`
- `src/presentation/components/molecules/m-note-editor.tsx`

## 6. Critères d'acceptation

- [x] Toucher un verset montre Comprendre, Surligner et Garder, et le verset reste visible
- [x] Versets dispersés : « Étude » est proposé, « Noter » ne l’est pas
- [ ] Tout se fait au clavier et avec un lecteur d’écran ; aucune information ne passe par la seule couleur
- [x] En Marc 2:5, « Comparer » souligne « pardonnés » et « remis »

## 7. Questions ouvertes

- ~~**Surlignages et versions**~~ : tranché le 2026-12-31, ils restent propres à chaque version.
- ~~**Hauteur du panneau**~~ : tranché le 2026-12-31, « Comprendre » garde ses trois boutons.

## 8. Réalisation (2026-12-31)

- **Panneau** : `m-verse-actions.tsx`, deux formes (panneau du téléphone dans le dock, pilule de l'ordinateur), mêmes trois groupes. En tête : la référence (« Marc 2:4-5 », « Marc 2:3, 5 »), l'icône « copier » (Copier le verset, Copier le lien, Partager) et X.
- **Comprendre** : « Grec » (Nouveau Testament, lettre α) ou « Hébreu » (lettre א) ouvre pour l'instant le panneau des mots d'origine existant, en attendant [M13](55-mobile-mots-origine.md) ; « Renvois » ouvre la liste des passages liés avec leur texte (un seul verset choisi, qui a des renvois) ; « Comparer » ouvre `m-verse-compare.tsx`.
- **Comparer** : le verset dans les trois versions, la version lue en premier. `compareTexts` (`src/domain/services/verse-compare.service.ts`) souligne chaque mot absent d'au moins une autre version, sans tenir compte des majuscules, des accents ni de la ponctuation. En Marc 2:5 : « remis » (BYM) et « pardonnés » (Segond, Darby), mais aussi « Yéhoshoua » et « Jésus ».
- **Surligner** : six pastilles de 28 px (32 px dès 360 px de large), nommées pour les lecteurs d'écran (« Surligner en vert », « Retirer le surlignage vert ») et cochées quand elles sont actives.
- **Garder** : « Noter » ouvre l'éditeur de note existant, seulement si les versets se suivent ; « Étude » ouvre `m-study-picker.tsx` : les études à cocher (« en partie » si elle ne contient qu'une partie de la sélection) et un champ « Nouvelle étude… » avec « Créer ». Le favori et le signet disparaissent du panneau : l'étude « Favoris » les remplace.
- **Feuilles** : « Comparer » et « Étude » prennent le style du dock ; le panneau glisse vers le bas avant elles et revient après.
- **Le verset reste visible** : s'il est sous le panneau, le texte remonte (320 ms après l'ouverture).
- **Audio** : le réglage par défaut devient « Sélection ». Il ne change pas pour qui l'a déjà réglé.
- **Soulignement ondulé** et repères du sélecteur de chapitres : ils suivent la couleur de la première étude qui contient le verset.
- **Six pastilles sur 320 px** : 6 × 28 px et 5 × 6 px tiennent avec le mot « Surligner ».

### Retouches (2026-12-31, après la 0.14.0)

D'après les captures du prototype envoyées par l'utilisateur :
- **En-tête** : la référence en serif gras, 22 px.
- **Comprendre** : trois tuiles de 68 px de haut, l'icône au-dessus du mot.
- **Surligner** : quatre feutres, jaune, vert, bleu et rose (`HIGHLIGHT_COLORS`), affichés en teinte claire, 44 px, coche sombre sur l'actif. Les surlignages des anciennes couleurs (orange, violet, rouge) restent affichés ; si la sélection en porte une, sa pastille s'ajoute en tête pour pouvoir la retirer.
- **Garder** : libellé à gauche, Noter (crayon) et Étude (dossier) en pastilles à droite, sous un filet.
- **Renvois** : la feuille « Passages liés » (`m-cross-refs.tsx`), au style du dock : la référence du verset sous le titre, puis chaque passage, sa référence en orange et son texte dans la police de lecture (cinq lignes au plus). Le dock s'efface avant elle.
- **Reste à faire** : la fiche du mot grec ou hébreu du prototype relève de la spec 55 (lot 5) ; « Grec » ouvre encore le panneau Strong actuel. La fenêtre de note garde son ancien style.
- **Taille du texte (2026-12-31)** : à la demande de l'utilisateur, les nouveaux menus reprennent l'échelle du reste de l'app : titres serif 18 px, libellés 13 px, versets dans les listes 15 px, tuiles de 58 px de haut ; les champs gardent 16 px (iOS).
- **Noter** : sans note sur la sélection, l'éditeur s'ouvre directement. L'éditeur et la liste des notes d'un verset passent dans `m-dock-panel.tsx`, une fenêtre au style du dock ancrée en haut de l'écran (au-dessus du clavier), centrée sur ordinateur.
- **Comparer et Passages liés simplifiés (2026-12-31)** : en-tête sur une ligne (la référence, puis « Comparer » ou « Passages liés » en petit, prop `kicker` de `BottomSheet`). Comparer : une ligne par version avec une pastille de largeur fixe ; seuls les mots qui diffèrent de la version lue sont surlignés (`<mark>`), dans les autres versions ; la note d'explication disparaît. Passages liés : la référence et deux lignes du texte, une flèche, toucher la ligne l'ouvre. Les filets entre les lignes restent.
- **Sans bordure** : `SELECTION_SURFACE` n'a plus de bordure (dock, barre de sélection, feuilles, fenêtre de note, recherche, lecteur audio).
- **Voile de la barre du haut** (`o-reader-topbar.tsx`) : dès qu'on a fait défiler, un fond flouté de la couleur de la page passe derrière la barre et s'estompe vers le bas ; teinte sépia comprise.
- **En-têtes fixes (2026-12-31)** : à la demande de l'utilisateur, dans `BottomSheet` le titre et la croix restent en place ; seul le contenu défile, sa barre contre le bord de la feuille. La fenêtre de note (`DockPanel`) et la recherche l'avaient déjà. Le pied fixe de l'étude colle au bas de la zone qui défile (`sticky bottom-0`).
- **Copier et messages (2026-12-31)** : à la demande de l'utilisateur, l'icône « Copier » n'ouvre plus de menu : un geste copie le texte de la sélection (versets, référence, version) puis son lien (`v=`, version, thème). « Copier le lien » et « Partager » sont retirés. Un message de fin d'action (`ToastHost`, `showToast`) s'affiche en haut de l'écran 2,2 s, au style du dock : copie, note ajoutée, enregistrée ou supprimée, ajout ou retrait d'une étude, nouvelle étude, surlignage, étude créée, copiée ou supprimée.
- **Défilement bloqué (2026-12-31)** : `useScrollLock` compte les verrous. Avant, chaque panneau remettait l'état trouvé à son ouverture ; deux panneaux superposés et fermés dans le désordre laissaient `overflow: hidden` sur la page.
