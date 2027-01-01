# Spec 58 — Choix du livre et du chapitre au style du dock

> **Statut** : Livré (2027-01-01) · **Priorité** : 🟠 Moyenne · **Effort** : S · **Dépendances** : [spec 43](43-mobile-barre-du-haut.md) (barre du haut), [spec 57](57-mobile-choix-version.md) (feuille au style du dock)
>
> Suite de la [refonte mobile](42-refonte-mobile.md), demandée par l'utilisateur le 2027-01-01 avec deux maquettes (« Choisir un livre », « Genèse · Choisir un chapitre »).

## 1. Objectif

Au téléphone, la pastille « Genèse 2 ▾ » ouvre aujourd'hui le petit menu de l'ordinateur : deux colonnes serrées, texte de 11 px, difficile à toucher. Elle ouvre désormais une feuille du bas au style du dock, en deux étapes : le chapitre du livre en cours, puis, si besoin, le livre.

## 2. Valeur utilisateur

- **Des cibles faites pour le pouce** : tuiles de 48 px, sur toute la largeur.
- **Le cas courant en un toucher** : la feuille s'ouvre sur les chapitres du livre lu ; changer de livre est un retour en arrière.
- **Un style commun** : la même surface que le dock, la barre de sélection de verset et la feuille « Version ».

## 3. Périmètre

- **Inclus** : la feuille du téléphone, ouverte par la pastille du livre dans la barre du haut.
- **Exclu** : le menu de l'ordinateur, qui ne change pas ; le lanceur de l'accueil.

## 4. Comportement

```text
ÉTAPE « CHAPITRE » (à l'ouverture)      ÉTAPE « LIVRE »
+----------------------------------+    +----------------------------------+
| (‹ Livres) Genèse             X  |    | Choisir un livre              X  |
| Choisir un chapitre              |    | [ Filtrer les livres          ]  |
| [1] [2] [3] [4] [5]              |    | Torah                            |
| [6] [7] [8] [9] [10]             |    | [Genèse    ] [Exode     ]        |
| ...                              |    | [Lévitique ] [Nombres   ]        |
+----------------------------------+    | Nevi'im — Prophètes              |
                                        | [Josué     ] [Juges     ] ...    |
                                        +----------------------------------+
```

- **Ouverture** : comme la feuille « Version » (spec 57), le dock descend d'abord, puis la feuille monte ; à la fermeture, la feuille glisse vers le bas, puis le dock remonte.
- **Étape « chapitre »** : la feuille s'ouvre sur le livre lu, son chapitre en cours marqué et amené à l'écran. Toucher un chapitre y mène et ferme la feuille.
- **« ‹ Livres »** : passe à l'étape « livre ».
- **Étape « livre »** : un champ « Filtrer les livres », puis les livres rangés par section (Torah, Nevi'im, Ketouvim, Testament de Yéhoshoua), deux par ligne. Le livre lu est marqué et amené à l'écran.
  - Toucher un livre ouvre ses chapitres. Un livre d'un seul chapitre y mène directement.
  - Le filtre accepte le nom, l'abréviation, sans accents (comme le menu de l'ordinateur) ; les sections disparaissent pendant le filtre. Entrée choisit le premier livre trouvé. Sans résultat : « Aucun livre ».
- **Repères** : comme dans le menu de l'ordinateur, un livre ou un chapitre garde ses points de surlignage, son signet et sa note.
- Le voile, la croix ou Échap ferment la feuille sans rien changer.

## 5. UI / UX

Style du dock (règle de l'utilisateur du 2026-12-31), adapté des maquettes :

- **Surface** : `DOCK_SHEET`, sombre et opaque, décollée de 12 px, coins de 22 px, sans bordure.
- **Tuiles** : fond un ton plus clair (`bg-foreground/[0.08]`), coins de 14 px, 48 px de haut, texte de 14 px (livres) et 15 px (chapitres). Survol en orange léger.
- **Élément actif** : fond orange léger (`bg-primary/10`), texte orange semi-gras, comme le reste de l'app (les maquettes montrent un orange plein ; on garde le code commun).
- **En-tête fixe** : titre en serif 18 px et croix ; « ‹ Livres » en pastille à gauche du nom du livre, texte orange. Seul le contenu défile.
- **Textes** : « Choisir un chapitre » et noms de section en 13 px atténués ; le champ de filtre en 16 px (sinon iOS zoome).
- **Passage d'une étape à l'autre** : court glissement latéral (vers la gauche en avançant, vers la droite en revenant), coupé si les animations sont réduites.

## 6. Spécification technique

| Fichier | Changement |
| --- | --- |
| `src/presentation/components/molecules/m-book-chapter-sheet.tsx` | Nouveau : la feuille et ses deux étapes |
| `src/presentation/components/molecules/m-bottom-sheet.tsx` | Prop `leading` : élément avant le titre (« ‹ Livres ») |
| `src/presentation/components/molecules/m-book-chapter-selector.tsx` | Au téléphone (`usePhoneLayout`), la pastille ouvre la feuille au lieu du menu |

Aucune donnée nouvelle : les repères viennent de `useChapterMarkers`, la recherche de `searchBooks`.

## 7. Critères d'acceptation

- [x] Au téléphone, « Genèse 2 ▾ » ouvre la feuille sur les chapitres de Genèse, le 2 marqué
- [x] Le dock s'efface avant l'ouverture et revient après la fermeture
- [x] Toucher « 5 » ouvre Genèse 5 et ferme la feuille
- [x] « ‹ Livres » montre les livres par section, Genèse marqué
- [x] « jean » dans le filtre montre Jean et les épîtres ; Entrée ouvre les chapitres de Jean
- [x] Abdias (un chapitre) s'ouvre directement
- [x] À l'ordinateur, le menu d'origine reste inchangé
