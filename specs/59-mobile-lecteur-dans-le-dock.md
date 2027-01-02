# Spec 59 — Le lecteur audio dans le dock

> **Statut** : Livré (2027-01-01) · **Priorité** : 🟠 Moyenne · **Effort** : M · **Dépendances** : [spec 37](37-lecture-audio-versets.md) (lecture audio), [spec 44](44-mobile-dock-trois-zones.md) (dock), [spec 57](57-mobile-choix-version.md) (feuilles au style du dock)
>
> Suite de la [refonte mobile](42-refonte-mobile.md). Choix de l'utilisateur du 2027-01-01 : l'option 1 de la [maquette](https://claude.ai/artifact/EQYWDUG2W4uiPVsgjKD7tC) (lecteur soudé au dock), avec une ligne repliée au défilement.

## 1. Objectif

Au téléphone, pendant l'écoute, le lecteur audio est aujourd'hui une deuxième pilule qui flotte au-dessus du dock. Il devient l'étage du haut du dock : un seul bloc sombre. Quand on fait défiler vers le bas, le dock ne disparaît plus pendant l'écoute : il se replie en une ligne, avec le bouton lecture/pause et la référence du verset lu.

## 2. Valeur utilisateur

- **Une seule barre à la fois**, comme pour les feuilles et la barre de sélection.
- **Moins de texte caché** : plus d'espace entre deux surfaces, et une seule petite ligne pendant la lecture.
- **La pause toujours à portée**, même en faisant défiler ou en sélectionnant un verset.

## 3. Périmètre

- **Inclus** : le téléphone (sous `md`) ; l'étage lecteur, la ligne repliée, la feuille « Écoute », la vitesse de lecture.
- **Exclu** : l'ordinateur, qui garde le lecteur flottant ; le lecteur flottant reste aussi au téléphone quand une autre barre remplace le dock (question à repérer, « Paroles de »).

## 4. Comportement

```text
BLOC COMPLET (à l'arrêt, en remontant, en fin de chapitre)
+------------------------------------+
|  ━━━━━━━━━━━━━───────────────────  |  ← progression
| (⏸)  Genèse 2 · Verset 9        ⌃  |
|      Puis Genèse 3                 |
|------------------------------------|
| Carnet    ‹  Rechercher  ›   Texte |
+------------------------------------+

EN DESCENDANT DANS LE TEXTE, PENDANT L'ÉCOUTE
          +--------------------+
          | (⏸) Genèse 2:9     |
          +--------------------+

FEUILLE « ÉCOUTE »
+------------------------------------+
| Écoute             (⏹ Arrêter)  X  |
| Genèse 2 · Verset 9                |
| ━━━━━━━━━━━━━───────────────────   |
|        (⏮)   ( ⏸ )   (⏭)           |
| (0,75 ×)  (1 ×)  (1,25 ×)  (1,5 ×) |
|------------------------------------|
| À la fin, enchaîner Genèse 3   [●] |
+------------------------------------+
```

- **Sans écoute** : rien ne change ; le dock s'efface en descendant, comme aujourd'hui.
- **Pendant l'écoute** (y compris en pause) : l'étage lecteur s'ajoute au-dessus du dock, dans la même surface. Le bloc prend des coins de 22 px au lieu de la forme de pilule.
  - Le bouton orange met en pause ou reprend.
  - Le reste de la ligne (référence, suite, chevron) ouvre la feuille « Écoute ». Si le verset lu est hors de l'écran après un défilement manuel, la référence passe en orange et la toucher ramène d'abord au verset lu (spec 37).
  - La progression (piste en cours sur le nombre de pistes) court en fine ligne sur le bord du haut.
  - Pendant le titre narré : « Genèse 2 · Titre ».
- **En descendant dans le texte** : le bloc s'efface et laisse une pilule centrée, à la largeur de son contenu : bouton lecture/pause de 32 px (zone tactile de 44 px) et « Genèse 2:9 ». Toucher la référence ouvre la feuille. En remontant, en fin de chapitre, ou quand le focus entre dans le dock, le bloc complet revient.
- **Sélection d'un verset** : l'étage lecteur reste au-dessus de la barre de sélection.
- **Feuille ouverte** (version, texte, carnet, écoute…) : le bloc descend avec le dock, l'écoute continue.
- **Feuille « Écoute »**, au style du dock :
  - verset précédent, lecture/pause, verset suivant ;
  - vitesse, dessous, sans titre : une pastille par choix (0,75 ×, 1 ×, 1,25 ×, 1,5 ×) ; gardée d'une visite à l'autre ;
  - « À la fin, enchaîner … » (le réglage de la spec 37), s'il y a un chapitre suivant ;
  - « Arrêter », dans l'en-tête avant la croix, loin des commandes de lecture. Le son coupe tout de suite ; le grand bouton devient un carré et la référence « Écoute arrêtée » pendant 700 ms, puis la feuille se ferme et l'étage lecteur disparaît. Le lecteur flottant fait de même avec sa croix ;
  - plus de bouton « Aller au verset lu » : toucher la référence du lecteur y ramène (spec 37).
- **Animations** (demande de l'utilisateur : « smooth, presque un effet de morphisme ») : le bloc et la pilule sont un seul élément qui se transforme. Largeur, coins, hauteur des deux étages, taille du bouton et marges s'animent ensemble (500 ms, courbe de détente à la iOS) ; la référence complète laisse place en fondu à la courte, ce qui part s'efface vite, ce qui arrive attend que la forme se pose. Quand l'écoute commence ou s'arrête, l'étage lecteur s'ouvre ou se referme de la même façon. Tout est coupé si les animations sont réduites.

### Écouter la sélection (2027-01-01)

À la demande de l'utilisateur, la barre de sélection du verset a un bouton « Écouter », juste avant « Copier » (ordinateur et téléphone). Il lit les versets sélectionnés, et eux seuls, dans l'ordre du texte, puis s'arrête sans enchaîner la suite du chapitre. Pendant la lecture, son icône devient l'égaliseur animé qui suit déjà le verset lu ; un toucher arrête la lecture et rend l'icône de lecture. Le bouton n'apparaît que si au moins un verset choisi a de l'audio.

## 5. Accessibilité

- Le bouton lecture/pause a un nom qui suit l'état (« Mettre en pause », « Reprendre la lecture »).
- La référence du verset lu reste annoncée par la zone `aria-live` existante (spec 37).
- Cibles de 44 px au moins.

## 6. Spécification technique

| Fichier | Changement |
| --- | --- |
| `src/presentation/components/molecules/m-verse-actions.tsx` | Bouton « Écouter » de la sélection |
| `src/presentation/components/molecules/m-dock-player.tsx` | Nouveau : étage lecteur, qui se transforme en pilule |
| `src/presentation/components/molecules/m-listen-sheet.tsx` | Nouveau : feuille « Écoute » |
| `src/presentation/components/molecules/m-reader-dock.tsx` | Étage lecteur dans le dock et dans la barre de sélection ; pilule repliée au lieu de l'effacement |
| `src/presentation/components/molecules/m-audio-player.tsx` | Masqué au téléphone, sauf quand une autre barre remplace le dock |
| `src/presentation/hooks/use-audio-reader.ts` | Expose la progression ; applique la vitesse à chaque piste |
| `src/presentation/stores/audio-player.store.ts` | Nouvelle préférence `rate` (vitesse), gardée avec `continueNext` |
| `src/presentation/components/templates/t-reader.tsx` | Relie le dock au lecteur, ouvre la feuille |

## 7. Critères d'acceptation

- [x] Au téléphone, lancer l'écoute ajoute l'étage lecteur au-dessus du dock, dans la même surface
- [x] En descendant, la pilule « ⏸ Genèse 2:9 » remplace le bloc ; en remontant, le bloc revient
- [x] Sans écoute, le dock s'efface en descendant comme avant
- [ ] Toucher un verset : la barre de sélection s'affiche sous l'étage lecteur
- [x] La feuille « Écoute » change de verset, de vitesse, d'enchaînement, mène au verset lu et arrête l'écoute
- [x] La vitesse choisie est gardée après un rechargement
- [x] « Écouter » dans la barre de sélection lit les versets choisis seulement, montre l'égaliseur animé, et s'arrête au toucher.
- [x] À l'ordinateur, le lecteur flottant ne change pas
