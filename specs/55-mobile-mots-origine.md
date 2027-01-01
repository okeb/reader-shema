# Spec 55 — Mots d’origine : le grec et l’hébreu sous le texte

> **Statut** : Livré (2026-12-31) · **Priorité** : 🟠 Moyenne · **Effort** : L · **Dépendances** : specs 02, 29, 31, 35 ; [spec 47](47-mobile-panneau-verset.md), [spec 51](51-mobile-reglages.md)
>
> Modification **M13**, **lot 7** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

**Aujourd’hui :** les Strong s’ouvrent dans un panneau séparé, loin du passage lu. **Demain :** le mot d’origine se place sous le mot français, dans le texte lui-même.

## 2. Valeur utilisateur

Le lien entre le mot français et le mot d’origine se voit d’un coup d’œil.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : la liste de toutes les occurrences, déjà couverte par la spec 02.

## 4. Comportement et écrans

```text
SOUS LE TEXTE
+------------------------------------+
| ( Grec, prononciation  Choisir X ) |
|                                    |
| 5 Jésus,   voyant  leur   foi,     |
|   Ἰησοῦς   ἰδὼν    αὐτῶν  πίστιν   |
|   iēsous   idōn    autōn  pistin   |
+------------------------------------+

FICHE DU MOT
+------------------------------------+
| pardonnés              (<) (>)   X |
| Marc 2:5                           |
| ἀφέωνταί   apheōntai               |
|                                    |
| Sens dans le dictionnaire          |
| Envoyer au loin, renvoyer...       |
| Voir les autres sens               |
|                                    |
| Le même mot ailleurs               |
| (laissèrent 1:18) (quitta 1:31)    |
|                                    |
| Le verset en grec                  |
| ἰδὼν δὲ ὁ Ἰησοῦς [...] ἀφέωνταί    |
|                                    |
| Verbe, parfait passif. Strong G863 |
+------------------------------------+
```

**Choisir ce qu’on voit**

- Le choix se fait dans « Aa Texte », avec trois cases à combiner : Grec, Prononciation, Numéro. Dans l’Ancien Testament, « Grec » devient « Hébreu ».
- Rien n’est coché au départ. Le choix est gardé d’une fois à l’autre.
- Aucun bouton n’est ajouté en haut de l’écran : cet outil ne sert pas à tous les lecteurs.
- Quand une case est cochée, une ligne en haut du chapitre rappelle le choix, avec « Choisir » et une croix pour masquer.
- Cocher, masquer ou fermer garde le même verset à l’écran.

**Pour un seul verset**

- « α Grec » ou « א Hébreu », dans le panneau du verset ([M5](47-mobile-panneau-verset.md)), annote ce verset seulement et ouvre la fiche d’un premier mot.
- Sans case cochée, le verset montre le dernier choix, ou le grec et la prononciation.
- La fiche propose « Afficher sous tout le texte ».

**Fiche du mot**

- Elle remplace le dock, et le mot touché s’allume dans le texte. Les flèches passent au mot voisin dans le verset.
- « Sens dans le dictionnaire » garde ce titre : le premier sens n’est pas toujours celui du verset.
- « Le même mot ailleurs » montre les autres traductions du même mot. Toucher l’une d’elles y mène.
- Dans le verset d’origine, chaque mot se touche, même ceux que la traduction ne rend pas.

**À garder de l’existant :** « Voir les occurrences », la page détail d’un Strong, les liens de l’étymologie, le badge « Expérimental » et la reprise après retour (spec 31).

**Données**

- L’API donne déjà tout : la traduction avec ses Strong, le texte d’origine avec sa forme exacte et sa prononciation, et les définitions en français.
- Relier les deux par numéro et par rang ne suffit pas pour les pronoms. En Marc 2:5, « tes » porte G4675, mais le texte grec porte G4771 : prévoir une table d’équivalences.
- Sur Marc 1 à 3 et Genèse 2, 26 mots sur 1 546 restent sans forme exacte. Ils montrent celle du dictionnaire.
- Toucher un mot ouvre sa fiche ; toucher le numéro du verset sélectionne le verset.

**Partir de la version 0.19.1**

- Le bouton « Grec » ou « Hébreu » existe déjà dans le panneau du verset (`m-verse-actions.tsx`). Il ouvre encore le panneau Strong séparé (`m-strong-panel.tsx`) : le brancher sur l’affichage sous le texte.
- Les trois cases vont dans la feuille « Texte » (`o-text-settings-sheet.tsx`).
- La fiche du mot reprend la surface du dock (`SELECTION_SURFACE`), et le dock s’efface pendant qu’elle est ouverte, comme pour le choix de la version ([spec 57](57-mobile-choix-version.md)).
- Le réglage `strongOriginalText` devient inutile dans le nouvel affichage : le retirer seulement si l’ordinateur ne s’en sert plus.
- Sur ordinateur, le panneau actuel reste en place pour cette itération.

## 5. Fichiers à modifier

- `src/presentation/components/molecules/m-strong-verse.tsx`
- `src/presentation/components/molecules/m-strong-panel.tsx`
- `src/presentation/components/molecules/m-verse-actions.tsx`
- `src/presentation/components/organisms/o-text-settings-sheet.tsx`
- `src/presentation/components/templates/t-reader.tsx`
- `src/presentation/components/organisms/o-reader-content.tsx`
- `src/presentation/hooks/use-strongs-for-verses.ts`
- `src/presentation/stores/reader-preferences.store.ts`

## 6. Critères d'acceptation

- [x] Aucune case cochée au départ dans « Sous chaque mot du texte » ; les trois se combinent
- [x] En Marc 2:5, « tes » montre σου, et non σοι
- [x] Cocher une case ne fait pas perdre le verset en cours de lecture
- [x] La fiche du mot remplace le dock ; il revient à la fermeture
- [ ] Lancer l’écoute ou présenter une étude avec les mots d’origine affichés ne casse rien
- [ ] Sur ordinateur, le panneau Strong actuel fonctionne comme avant

## 7. Questions ouvertes

- **Grec :** qui relit l’exemple de Marc 2:5 avant la mise en ligne ?

## 8. Notes d'implémentation (2026-12-31)

- **Rapprochement** : `src/domain/services/origin-words.service.ts` (`alignOrigin`, table `STRONG_FAMILIES` des pronoms et de G1492 → G3708, transcription du grec). Marc 2:5 : « tes » → σου.
- **Données** : `use-origin-words.ts` lit la traduction avec ses Strong et « orig » pour les versets affichés ; `use-origin-display.ts` tient les lignes choisies, le verset annoté seul, la fiche ouverte, et garde le premier verset visible à sa place quand la hauteur change.
- **Rendu** : `m-origin-verse-text.tsx`, chaque mot en colonne alignée en haut de la ligne. Seulement sous le point de rupture `md` ; sur ordinateur, le panneau Strong ne change pas.
- **Fiche** : `o-origin-word-sheet.tsx`, surface du dock, sans voile ni blocage du défilement ; le dock s'efface (`dockAway`). « Le même mot ailleurs » lit 24 occurrences de la concordance BYM et montre jusqu'à 8 traductions différentes. Sélectionner un verset ferme la fiche.
- **Reprise** : `strong-resume.store.ts` garde `origin` (verset, mot, verset seul) ; « Fiche complète » puis Retour rouvre la fiche.
- **Non vérifié** : l'écoute et la présentation d'une étude avec les mots affichés, et un appareil réel. La relecture grecque de Marc 2:5 (question ouverte) reste à faire.
- **Mot actif (2027-01-01)** : à la demande de l'utilisateur, plus de fond ni de cadre ; le mot français est souligné en orange et ses lignes d'origine passent en gras.
- **Fond léger (2027-01-01)** : à la demande de l'utilisateur, le mot français actif reçoit aussi `bg-primary/15`, sur le mot seul, sans toucher aux lignes d'origine.
