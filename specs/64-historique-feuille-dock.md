# Spec 64 — Historique : la feuille au style du dock

> **Statut** : ✅ Implémenté (2027-01-02) · **Priorité** : 🟠 Moyenne · **Effort** : S · **Dépendances** : [spec 13](13-navigation-history.md) (historique, données), [spec 48](48-mobile-carnet.md) (carnet, l'entrée actuelle), [spec 57](57-mobile-choix-version.md) (feuille au style du dock), [spec 58](58-mobile-choix-livre-chapitre.md) (tuiles), [spec 44](44-mobile-dock-trois-zones.md) (dock).

## 1. Objectif

L'historique de lecture est le **dernier panneau de l'ancienne coque** : sur l'ordinateur, il flotte dans un rail de gauche sans cadre (rangées de 13 px à 40 % d'opacité), et au téléphone il occupe un tiroir plein écran. Pendant ce temps, tout le reste a déménagé vers les feuilles au style du dock : « Version » (57), « Livre » (58), le carnet (48), le compte (63). Cette spec range l'historique dans la même coque que le carnet, avec ses rangées dans l'idiome du dock.

## 2. Valeur utilisateur

- **Une seule coque** : l'historique ressemble au carnet qu'il est voisin dans le dock ; plus de « rail fantôme » à gauche ni de tiroir plein écran.
- **Lisible sans deviner** : les entrées passent de 40 % d'opacité à du texte plein ; les jours sont des repères clairs.
- **Fait pour le doigt** : retirer une entrée ne demande plus un survol (impossible au doigt) — le ✕ est visible en permanence ; chaque rangée fait 44 px.

## 3. Périmètre

- **Inclus** : la refonte de `m-history-panel` en feuille au style du dock (téléphone **et** ordinateur), l'ouverture depuis le carnet et depuis le dock, les rangées par jour, le retrait et l'effacement.
- **Exclu (pour cette itération)** : les données — la persistance `bym:nav-history`, la déduplication et la limite `HISTORY_MAX` restent inchangées ([spec 13](13-navigation-history.md)) ; l'historique reste **local-only** (spec 22, jamais synchronisé, jamais agrégé) ; l'usage de l'historique par l'accueil (« Lus récemment », [spec 52](52-mobile-accueil.md)) et la reprise (spec 04), déjà cohérents, ne changent pas ; la palette ⌘K.

## 4. Spécification fonctionnelle

Comportement inchangé, coque neuve :

- **Groupes par jour** (fonction `groupByDay` inchangée) : « Aujourd'hui », « Hier », puis les dates ; l'ordre va du plus récent au plus ancien.
- **Toucher une rangée** y mène (référence, version et sélection d'origine restaurées) et referme la feuille.
- **✕ retire** l'entrée de l'historique (pas de confirmation pour un item, comme aujourd'hui).
- **« Effacer l'historique »** au pied : confirmation (ConfirmDialog, inchangée), effacement global irréversible.
- Raccourci **H** inchangé (ordinateur) : la feuille s'ouvre à la place du rail.
- Historique vide : état vide « Aucune lecture récente » (l'atome `EmptyState` du carnet).

## 5. UI / UX

### 5.1 Emplacement & déclencheurs

Les entrées existent déjà et ne changent pas d'endroit ; seule la *coque* de destination change :

```text
ORDINATEUR                                     TÉLÉPHONE
+-------------------------------------------+    +--------------------------------+
| logo      Genèse 2 ▾    ⌕                 |    | logo  Genèse 2 ▾   ○⌄          |
|                                           |    |                                |
|              texte                        |    |          texte                 |
|                                           |    |                                |
|[LSG]  H  Aa  Carnet                       |    | [ Carnet ‹Rech› Texte ]        |
+-------------------------------------------+    +--------------------------------+
[H] du dock — ou la touche H —                     Carnet, bas : rangée
ouvre la feuille Historique ;                      « Historique de lecture » →
le dock s'efface le temps                          la feuille ; il referme
de la feuille et remonte                           d'abord le carnet, puis
à sa fermeture. Accueil :                          cette feuille monte au
« Lus récemment », inchangé                        dessus du dock.
```

- **Ouverture au rituel du dock** (specs 57–59) : le dock s'efface d'abord (`dock-away`), la feuille monte ; à la fermeture, l'inverse. Depuis le carnet : le carnet se referme d'abord, et la feuille historique monte ensuite (séquence du même délai que la sortie d'une feuille).
- **L'ordinateur** : la feuille est centrée (`md:max-w-lg`, comme le carnet), le dock s'efface pendant l'ouverture — le bouton [H] du dock ne « s'allume » plus d'un panneau qui reste derrière.

### 5.2 Disposition

```text
+---------------------------------------------------------+
|  Historique                                           ✕ |   ← feuille du bas (téléphone) ou
|  Les chapitres lus récemment.                           |      fenêtre (ordinateur), DOCK_SHEET
|                                                         |
|  Aujourd'hui                                            |   ← jour : 13 px atténués (comme les
|                                                         |      sections du choix du livre, spec 58)
|  +---------------------------------------------------+  |
|  | Jean 3 · LSG                    ✕  ›             |  |   ← rangée 44 px, pilule :
|  +---------------------------------------------------+  |      hover orange léger, chevron ›
|  +---------------------------------------------------+  |
|  | Jean 2 · BYM                    ✕  ›             |  |
|  +---------------------------------------------------+  |      chapitre en cours : orange léger,
|                                                         |      texte semibold (DOCK_PILL_ACTIVE)
|  Hier                                                   |
|  +---------------------------------------------------+  |
|  | Marc 5 · DARBY                 ✕  ›              |  |
|  +---------------------------------------------------+  |
|  | Genèse 50 · BYM               ✕  ›               |  |
|  +---------------------------------------------------+  |      ✕ retrait : atténué en permanence,
|                                                         |      rouge à l'appui (visible au doigt)
|                                                         |
|  ─────────────────────────────────────────────────────  |   ← filet du pied (comme le carnet)
|  Effacer l'historique                                   |   ← rangée destructive
+---------------------------------------------------------+
```

**États des rangées** (l'idiome des rangées du carnet — `h-11 rounded-full px-3`) : au repos, texte plein 14 px ; survol ou appui : fond orange léger + texte orange ; le chapitre **en cours de lecture** est marqué en permanence (fond orange léger, semibold, comme `DOCK_PILL_ACTIVE`) ; un ✕ atténué précède le chevron.

**Confirmation de l'effacement** (ConfirmDialog existant, rendue en tuile au style du dock) :

```text
+---------------------------------------------------------+
|  Effacer l'historique ?                               ✕ |
|                                                         |
|  Les chapitres récents seront retirés de                |
|  cet appareil. Cette action est irréversible.           |
|                                                         |
|  ─────────────────────────────────────────────────────  |
|  Effacer l'historique    (destructive)                  |
+---------------------------------------------------------+
```

### 5.3 États & interactions

- **Feuille ouverte, lecture par-dessus** : la feuille couvre le bas ; le dock est caché ; Échap, ✕ ou le voile referment.
- **Entrée touchée** : navigation immédiate + fermeture de la feuille ; le dock remonte (rituel).
- **Entrée retirée** : la rangée quitte la liste sans fermer la feuille ; si le jour devient vide, son libellé s'en va avec lui.
- **Feuille vide** : état vide (atome `EmptyState`) : « Aucune lecture récente » — les entrées réapparaîtront seules à l'usage, sans rien demander.
- **Effacement confirmé** : la feuille se referme sur un état vide (pas de fanfare, doctrine 00).

### 5.4 Responsive

- Téléphone : feuille du bas, décollée de 12 px des bords, coins 22 px, hauteur bornée (88 dvh) — `DOCK_SHEET`.
- Ordinateur : même feuille centrée (`md:mx-auto md:w-full md:max-w-lg`), exactement comme le carnet.

### 5.5 Thème clair/sombre & accessibilité

- Surface `SELECTION_SURFACE` : **toujours sombre, même en mode clair**, sans bordure — comme le carnet et toutes les feuilles du dock.
- `role="dialog"` + `aria-modal` (via `BottomSheet`), piège à focus, Échap, défilement du fond verrouillé.
- Rangées de 44 px ; le ✕ porte un nom accessible (« Retirer Jean 3 de l'historique ») ; les libellés de jour sont des titres de section (ARIA, sans surcharge visuelle) ; la liste de chaque jour reste une `ul` unique.
- `prefers-reduced-motion` : glissements coupés, comme partout.

### 5.6 Micro-copy (FR)

- Titre : « Historique » — sous-titre : « Les chapitres lus récemment. »
- Jours : « Aujourd'hui », « Hier », puis la date (« 12 juin »).
- Rangée : la référence seule (« Jean 3 »), la version en fin de rangée en 12 px atténués (« LSG ») ; le chapitre en cours n'ajoute pas de mention (l'orange parle).
- Retrait : « Retirer de l'historique » (accessible) ; l'état d'appui du ✕ tourne rouge.
- Pied : « Effacer l'historique » → « Effacer l'historique ? » / « Les chapitres récents seront retirés de cet appareil. Cette action est irréversible. » → « Effacer » / « Annuler ».
- Vide : « Aucune lecture récente » — « Les chapitres que tu lis apparaîtront ici. »

## 6. Spécification technique

### 6.1 Fichiers (nouveaux / modifiés)

| Fichier | Changement |
| --- | --- |
| `src/presentation/components/molecules/m-history-panel.tsx` | Reconstruite sur `BottomSheet` + `DOCK_SHEET` (en-tête serif, croix 44 px, corps qui défile, pied sous filet) ; le voile/tiroir mobile de l'ancienne coque disparaît |
| `src/presentation/components/templates/t-reader.tsx` | L'ouverture depuis le carnet enchaîne la fermeture du carnet puis la montée de la feuille ; la feuille ouvre `dock-away(true)` et le referme à la sortie — raccours `H` inchangé |
| `src/presentation/lib/date-grouping.ts` | Inchangé (déjà partagé avec l'accueil) |
| — | `navigation-history.store` (données, `HISTORY_MAX`), `ConfirmDialog`, `EmptyState`, `a-empty-state`, dock : inchangés |

### 6.2 Données & persistance

Aucune nouvelle donnée : `bym:nav-history` reste local-only, dédupliqué par entrée, plafonné (`HISTORY_MAX`) — [spec 13](13-navigation-history.md). Rien n'est synchronisé, rien n'est agrégé (spec 22, doctrine 00).

### 6.3 API / contraintes

Aucun appel réseau : l'historique vit dans le store (zustand + persistance locale). La feuille est purement écran.

## 7. Critères d'acceptation

- [ ] L'historique s'ouvre en feuille au style du dock — téléphone et ordinateur — conformément aux schémas §5.2 ; le rail de gauche et le tiroir plein écran ont disparu.
- [ ] Le dock s'efface à l'ouverture et remonte à la fermeture ; depuis le carnet, le carnet se referme d'abord.
- [ ] Les entrées sont regroupées par jour (« Aujourd'hui », « Hier », dates) en 13 px atténués, les plus récentes d'abord.
- [ ] Rangées de 44 px : texte plein (plus de 40 % d'opacité), hover orange léger ; le chapitre en cours est marqué en permanence.
- [ ] le ✕ de retrait est visible en permanence (accessible au doigt) et tourne rouge à l'appui ; il retire l'entrée sans fermer la feuille.
- [ ] « Effacer l'historique » au pied sous filet ; confirmation au style du dock ; l'effacement est global et irréversible.
- [ ] Historique vide : état vide du carnet ; les fonctions d'entrée (dock [H], rangée du carnet, touche H) ne changent pas.
- [ ] Accueil : « Lus récemment » et « Reprendre » inchangés (les données ne changent pas).
- [ ] Historique non synchronisé, jamais agrégé (doctrine 00, spec 22) ; local-only conservé.
- [ ] `tsc --noEmit` + `next build` verts ; non-régression accueil / reprise / palette ⌘K.

## 8. Risques & questions ouvertes

- **Accoutumance au rail** : à l'ordinateur, l'historique quitte un emplacement qu'il occupait depuis longtemps ; la feuille est plus large à lire, mais demande un clic. Accepté (cohérence d'abord) ; le bouton [H] reste où il est.
- **Groupes-dates longs** sur un usage intensif : le corps défile ; la plafonne `HISTORY_MAX` borne la hauteur de la liste.
- **Ouvert** : faut-il un glisser-à-gauche pour retirer l'entrée au téléphone (comme la corbeille des notifications) ? Resté au ✕ visible — un seul geste, même idiome que la feuille du carnet ; un glissement pourra s'ajouter si les retours le demandent.
- **Accueil / feuille** : les rangées de la feuille et les pilules « Lus récemment » de l'accueil pourraient partager une molécule ; non tranché — à voir à l'implémentation si le coût est nul.
