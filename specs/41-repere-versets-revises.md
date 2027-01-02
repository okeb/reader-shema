# Spec 41 — Repère « verset révisé » pendant la lecture

> **Statut** : ✅ Implémenté · **Priorité** : Moyenne · **Effort** : S · **Dépendances** : spec 40 (journal des révisions, `getTextRevisions` / `getTextRevisionBook`)

## 1. Objectif
La page « Révisions du texte » (spec 40) liste les versets révisés, mais le lecteur qui lit
simplement son chapitre ne voit rien. Un petit repère sur les versets dont le texte a été
révisé récemment ouvre, en un toucher, l'avant/après du verset.

## 2. Valeur utilisateur
- **Mémorisation** : celui qui connaît un verset par cœur comprend pourquoi il « sonne »
  autrement.
- **Confiance** : la révision est signalée là où on la rencontre, pas seulement sur une page à part.
- **Discrétion** : le repère disparaît de lui-même après quelques semaines et se règle (toujours,
  sélection, jamais) comme les renvois.

## 3. Périmètre
- **Inclus** : repère sur les versets révisés dans les 30 derniers jours, en lecture continue de
  la BYM (dispositions « paragraphe », « verset par verset », « sans numéros ») ; fenêtre
  avant/après (feuille au style du dock) avec la date de la mise à jour et un lien vers
  la page Révisions ; réglage « Versets révisés » (Toujours / Sélection / Jamais) dans les
  réglages de lecture, synchronisé avec les autres réglages.
- **Exclu** : mode références (cartes), lecture parallèle, autres versions que la BYM ;
  notification « depuis ta dernière visite » ; retouches de ponctuation (aucun repère : pas de
  changement de sens).

## 4. Spécification fonctionnelle
- **Version** : uniquement quand la version principale est la BYM (seule version révisée en
  continu). Aucune requête sinon.
- **Récence** : un lot du journal est « récent » si sa date est dans les 30 jours précédant
  aujourd'hui (date UTC). Seuls les lots récents qui contiennent le livre courant sont chargés
  (un fichier par lot et par livre, mis en cache 1 h et partagé avec la page Révisions).
- **Versets marqués** : versets du chapitre courant de `kind` « texte » ou « ajout » dans un lot
  récent. Les retouches de ponctuation ne sont pas marquées.
- **Plusieurs révisions récentes d'un même verset** : la fenêtre les liste toutes, de la plus
  récente à la plus ancienne.
- **Réglage** « Versets révisés » :
  - Toujours (défaut) : repère sur chaque verset révisé ;
  - Sélection : repère seulement sur les versets sélectionnés ;
  - Jamais : aucun repère (et aucune requête).
- **Mode focus** : repère masqué (comme le cluster d'actions), pour ne pas distraire.
- **Erreur / API absente** : aucun repère, aucune erreur visible.

## 5. UI / UX
### 5.1 Emplacement & déclencheurs
Icône crayon (`pencil-edit-02`) après le texte du verset, à côté des indicateurs de note et de
renvois, même taille (14 px), couleur atténuée, primaire au survol. Clic/toucher → fenêtre
avant/après ; le clic ne sélectionne pas le verset.

### 5.2 Disposition (wireframe)
```
… et l'Esprit d'Elohîm planait au-dessus des eaux. ✎

┌ Genèse 1:2  Révisé ────────────────────── ✕ ┐
│ Mise à jour du 5 décembre 2026               │
│ Et la terre ~~était~~ [devint] informe…      │
│                                              │
│ Toutes les révisions du texte →              │
└──────────────────────────────────────────────┘
```

### 5.3 États & interactions
Échap ou clic hors de la fenêtre = fermeture. Le lien « Toutes les révisions du texte » ouvre
`/revisions`.

### 5.4 Responsive
Feuille au style du dock (`BottomSheet` + `DOCK_SHEET`), comme les passages liés : en bas de l'écran,
centrée sur ordinateur (`max-w-lg`). Le dock descend avant l'ouverture et remonte après la fermeture.
L'en-tête (référence, « Révisé », croix) reste fixe ; le contenu défile dessous.

### 5.5 Thème clair/sombre & accessibilité
Bouton avec `aria-label` « Verset révisé : voir l'avant/après » ; fenêtre `role="dialog"`
`aria-modal`, titrée ; diff via `RevisionDiff` (spec 40 : `<del>`/`<ins>` + libellés masqués).

### 5.6 Micro-copy (FR)
- Réglage : « Versets révisés » — Toujours / Sélection / Jamais.
- Bouton : « Verset révisé : voir l'avant/après ».
- Fenêtre : « Genèse 1:2 », « Révisé », « Mise à jour du 5 décembre 2026 », « Verset ajouté »,
  « Toutes les révisions du texte ».

## 6. Spécification technique
### 6.1 Fichiers (nouveaux / modifiés)
- Domain : `services/text-revision.service.ts` (+ `recentRevisionDates`, pur, testable).
- Presentation : `hooks/use-chapter-revisions.ts` (journal + lots récents du livre via
  `useQueries`, mêmes clés de cache que la page Révisions) ; `hooks/use-text-revisions.ts`
  (paramètre `enabled`) ; `molecules/m-verse-revision.tsx` (fenêtre) ;
  `organisms/o-reader-content.tsx` (repère) ; `templates/t-reader.tsx` (branchement) ;
  `molecules/m-reading-settings.tsx` (réglage).
- Shared : `constants/reader-preferences.ts` (`RevisionMarksMode`, `revisionMarks`) ;
  store `reader-preferences.store.ts` (persisté + sync, défaut appliqué aux anciens réglages).

### 6.2 Données & persistance
Réglage `revisionMarks` persisté avec les réglages de lecture (localStorage + sync opt-in).
Données de révision : React Query, `staleTime` 1 h, aucune persistance.

### 6.3 API / contraintes
Réutilise `GET /changes/bym` puis `GET /changes/bym/{date}/{osis}` pour chaque lot récent
contenant le livre. Pas de nouvel endpoint.

## 7. Critères d'acceptation
- [x] En BYM, un verset révisé dans les 30 derniers jours porte le repère ; un verset seulement
  retouché en ponctuation n'en porte pas.
- [x] Le repère ouvre l'avant/après avec la date ; le lien mène à `/revisions`.
- [x] Réglage Toujours / Sélection / Jamais respecté ; masqué en mode focus.
- [x] Aucune requête de révision hors BYM ou avec « Jamais ».
- [x] `tsc`, `arch:check` (aucune nouvelle violation), `changelog:check` OK.

## 8. Risques & questions ouvertes
- Un gros lot (1 305 versets le 5 décembre 2026) marque beaucoup de versets pendant 30 jours ;
  le réglage permet de les masquer.
- La fenêtre de 30 jours est une constante ; une préférence « depuis ma dernière visite »
  pourra la remplacer plus tard.
