# Spec 18 — Doodles (logo d'occasion)

> **Statut** : Livré (2026-12-29) — v3, moteur SVG dessiné en code · **Priorité** : Basse · **Effort** : M ·
> **Dépendances** : aucune (SVG + CSS + Web Animations API natifs)
>
> **v3 (2026-12-29)** : le moteur Rive est abandonné (aucun fichier `.riv` n'a pu être produit —
> l'éditeur demandait une compétence que le projet n'a pas). Chaque doodle est désormais une
> **illustration SVG dessinée en code**, dans un style plat granuleux commun, qui **remplace
> entièrement le logo**. Deux doodles livrés : **Bible** (chaque dimanche) et **Buisson ardent**
> (pendant Pessah). L'interaction v2 (icône d'info + dropdown, clic qui anime) est conservée.
>
> **Hanoukka (2026-12-29)** : troisième doodle, la **ménorah** du Temple (pendant Hanoukka). Une
> fête saisie en `hebrewManual` peut désormais finir l'année suivante.

## 1. Objectif

Faire vivre le logo de la topbar et de l'accueil à la manière des **Google Doodles** : certains
jours, le logo est remplacé par une **illustration animée** liée à l'occasion (fête, jour de la
semaine). Un clic sur l'illustration la fait réagir ; une icône d'info ouvre l'explication
(occasion + versets liés). Le reste du temps, le logo habituel est inchangé.

## 2. Valeur utilisateur

- **Identité & chaleur** : un logo vivant rend le lecteur moins statique et crée un rendez-vous
  (« qu'y a-t-il aujourd'hui ? »).
- **Ancrage liturgique** : marquer Pessah et le jour du Seigneur rappelle le calendrier des
  Écritures.
- **Découverte** : l'explication mène à des versets en contexte (route `/read`).
- **Coût nul** : aucun asset à charger, aucune dépendance, aucun appel serveur.

## 3. Périmètre

- **Inclus** :
  - Registre éditorial des occasions en code (`src/shared/constants/doodles.ts`).
  - Résolution côté client de l'occasion du jour (`useDoodle`).
  - Deux illustrations : **Bible** et **Buisson ardent** (§4.4).
  - Icône d'info + dropdown d'explication (§4.6), respect du mode focus et de la réduction des
    animations.
- **Exclu** :
  - Suivi de la souris générique (inclinaison du logo) : écarté, il n'a pas de sens sur une
    illustration plate. Seul le buisson ardent réagit au survol, par un effet propre à la scène
    (§4.4).
  - Dessins pour les autres occasions du registre (Shavouot, Roch Hachana, Yom Kippour, Souccot) :
    elles restent inscrites mais **sans dessin**, donc sans effet (§4.2).
  - Conversion automatique du calendrier hébraïque (table annuelle saisie à la main, §8).
  - Réglage utilisateur pour désactiver les doodles (§8).

## 4. Spécification fonctionnelle

### 4.1 Occasions

Une **occasion** = un créneau (`when`) + un identifiant (`id`) + un contenu (titre, description,
versets liés) + une **priorité** + un **dessin** facultatif (`art`).

Règles de `when` (évaluées sur la date locale du visiteur) :
- `fixed` : jour/mois grégorien fixe.
- `season` : plage jour/mois → jour/mois, à cheval sur l'année possible.
- `range` : plage `YYYY-MM-DD → YYYY-MM-DD`.
- `hebrewManual` : table `{ année de début: { start, end } }` pour les fêtes mobiles ; une plage
  peut finir l'année suivante (Hanoukka, fin décembre → début janvier).
- `weekly` : un jour de la semaine (`weekday`, 0 = dimanche … 6 = samedi), chaque semaine.

Occasions dessinées :

| Occasion | `when` | Priorité | Dessin |
|---|---|---|---|
| La Parole | `weekly`, dimanche | 10 | `bible` |
| Pâque (Pessah) | `hebrewManual` 2026 : 2–9 avril · 2027 : 22–29 avril | 100 | `buisson-ardent` |
| Hanoukka (fête de la Dédicace) | `hebrewManual` 2027 : 25 décembre 2027 – 1er janvier 2028 | 100 | `menorah` |

Un dimanche de fête, la fête (priorité 100) l'emporte : le buisson ardent s'affiche le dimanche
25 avril 2027, la ménorah le dimanche 26 décembre 2027. Comme pour Pessah, la plage couvre les jours
de fête : Hanoukka commence le 24 décembre 2027 au coucher du soleil.

### 4.2 Résolution

`resolveDoodle(now)` retient, parmi les occasions **actives ce jour et pourvues d'un dessin**, celle
de plus haute priorité (à égalité : la première déclarée). Une occasion sans dessin est ignorée —
elle ne masque jamais une occasion dessinée de priorité plus basse. Aucune occasion → `null`.
Pour `hebrewManual`, toutes les plages de la table sont testées (et non la seule entrée de l'année
courante) : le 1er janvier 2028 reste dans Hanoukka 2027.

`useDoodle()` calcule après montage (jamais pendant le SSR), puis recalcule au passage de minuit
et au retour sur l'onglet (`visibilitychange`).

### 4.3 Comportement du logo

- Pas de doodle → logo actuel strictement inchangé (lien vers l'accueil, variantes, focus).
- Doodle actif → l'illustration **remplace le logo** au même emplacement (topbar : `h-[4.5rem]
  md:h-20` ; accueil : `h-28`), largeur déduite du format de l'illustration. Elle n'est pas un lien.
- **Entrée** : jouée une seule fois par jour et par doodle (§6.2) ; les jours suivants de la même
  journée, l'illustration apparaît directement dans son état de repos animé.

### 4.4 Les illustrations

Style commun : aplats, dégradés à deux teintes, **grain** (milliers de points dessinés en code,
plus denses dans les ombres), objet qui **flotte** doucement au-dessus d'une **ombre au sol**.
L'ombre est un nuage de grain bleu **fixe**, avec un noyau sombre qui grossit et fonce quand l'objet
descend, rapetisse et pâlit quand il monte. Le dessin est identique en thème clair et sombre ;
seules les couleurs de l'ombre suivent le thème.

**Bible** — une Bible ouverte, vue de face et légèrement de dessus : le bord haut (le plus
éloigné) est **plus étroit** que le bord bas, en perspective. Couverture en cuir marron avec son
épaisseur, tranches de pages en couches, pages crème bombées (ombre vers le pli), lignes de texte
qui suivent la perspective, signet corail qui pend sous le livre. Les **pages sont la source de
lumière**, comme un écran : elles s'allument (plus fort au centre), une lueur déborde un peu du
livre, et un **faisceau** lisse en forme de cône monte de leur surface, traversé de poussières de
grain. Le faisceau n'a pas de rayons : seule son intensité varie. Il est plus court que dans la
démo pour tenir dans la topbar (sa pointe déborde un peu au-dessus du logo).
- Repos : pages, lueur et faisceau respirent ensemble (intensité qui varie, ~2,8 s) ; les
  poussières montent ; une page se tourne toutes les 3,6 s environ ; le signet se balance
  doucement, comme un pendule, accroché au pli.
- Entrée : le livre tombe en place.
- Clic : une vingtaine de pages défilent en rafale, la lumière s'intensifie, et le signet, secoué,
  part en grand balancement qui s'amortit avant de reprendre son mouvement de repos.

**Buisson ardent** — un buisson vert granuleux, éclairé de rouge sur le dessus, d'où sortent cinq
flammes triangulaires (dégradé rouge → corail) ; des étincelles en losange montent.
- Repos : les flammes s'étirent et se tassent chacune à son rythme.
- Entrée : les flammes s'allument une à une.
- **Survol (souris)** : les flammes se penchent vers le curseur et s'étirent quand il approche ; le
  grain du buisson s'avive du côté du curseur. Retour en douceur quand la souris s'en va.
- Clic : **embrasement** — les flammes grandissent (~60 %) et virent au jaune-rouge, un halo
  s'élargit, des losanges jaillissent, puis tout revient au calme (~1,7 s).

**Ménorah** — la ménorah du Temple : sept lampes (une au centre, trois de chaque côté) au sommet de
branches en arc, toutes à la même hauteur, sur une tige à nœuds. Laiton granuleux (grain sombre en
bas, clair en haut), coupes en fleur d'amandier sous chaque flamme. Elle est **posée** sur un socle à
deux marches et **ne flotte pas** : son ombre de contact est fixe, sans noyau qui respire. Flammes
triangulaires **jaunes** (jaune → orangé, base rouge), entourées chacune d'une **lueur marquée**
(cœur presque blanc, puis doré et orangé), et un **halo** chaud commun baigne le haut de la ménorah.
Des étincelles en losange montent.
- Repos : les flammes vacillent chacune à son rythme ; lueurs et halo respirent.
- Entrée : la lampe centrale s'allume, puis les paires de l'intérieur vers l'extérieur, chacune avec
  sa lueur ; le halo apparaît avec elles.
- Survol : aucune réaction.
- Clic : **huile versée** — une goutte d'huile dorée tombe dans chaque lampe, d'abord au centre puis
  par paires vers l'extérieur (Lévitique 24:2 : de l'huile pure pour que les lampes brûlent
  continuellement). Chaque flamme se ravive en recevant sa goutte (elle s'élève, sa lueur grandit),
  puis le halo s'élargit et s'apaise (~2,4 s). **Les lampes ne s'éteignent jamais** : une flamme
  soufflée serait un mauvais signe (« garder sa lampe allumée »).

### 4.5 Cas limites

- Aucune occasion dessinée active → logo normal.
- Plusieurs occasions dessinées le même jour → la priorité la plus haute gagne.
- Passage de minuit → recalcul sans recharger la page.
- **Mode focus** (spec 17) : illustration figée (aucune animation), ni icône d'info, ni dropdown,
  ni réaction au clic ou au survol ; le clic reste « quitter le focus ».
- **Réduction des animations** (préférence OS `prefers-reduced-motion` ou réglage du lecteur
  `reduce-motion`) : illustration figée, ni réaction au clic ni au survol.

### 4.6 Interaction (icône d'info et dropdown)

1. **Icône d'info** en coin de l'illustration : apparaît au survol (desktop), toujours visible au
   tactile. Son clic ouvre le **dropdown** d'explication.
2. **Clic sur l'illustration** : déclenche sa réaction (§4.4). N'ouvre rien, ne navigue pas.
3. **Dropdown** : bouton « Accueil » (libellé au survol, pattern prev/next du sélecteur de
   chapitre), titre, description, versets liés (liens `/read?…`), lien externe facultatif.
   Fermeture : ✕, Échap, clic extérieur.

## 5. UI / UX

- Emplacements : logo de la topbar du lecteur (`o-reader-topbar`) et icône du bloc marque de
  l'accueil (`o-home`).
- Micro-copy : titre = `label` de l'occasion (« La Parole », « Pâque (Pessah) ») ; icône d'info :
  « En savoir plus sur {label} » ; l'illustration porte `role="img"` et `aria-label={label}`.
- Contenu des cartes :
  - **La Parole** — versets : Psaumes 119:105.
  - **Pâque (Pessah)** — versets : Exode 3:1-14 (le buisson ardent), Exode 12:1-14 (l'agneau).
  - **Hanoukka (fête de la Dédicace)** — versets : Jean 10:22-23 (Yéhoshoua au Temple à la
    Dédicace), Jean 8:12 (la lumière du monde), Lévitique 24:2-4 (l'huile des lampes).

## 6. Spécification technique

### 6.1 Fichiers

- `src/shared/constants/doodles.ts` — types (`DoodleWhen` dont `weekly`, `DoodleArt =
  'bible' | 'buisson-ardent' | 'menorah'`, `Doodle.art?`), registre `DOODLES`, `isDoodleActive`,
  `resolveDoodle` (ignore les occasions sans `art`).
- `src/presentation/lib/doodle-art.ts` — outils de dessin purs et déterministes (générateur
  pseudo-aléatoire à graine fixe, grain en un seul `<path>` de points, test point-dans-polygone,
  géométrie de l'ombre).
- `src/presentation/components/atoms/a-doodle-bible.tsx`, `a-doodle-buisson-ardent.tsx` et
  `a-doodle-menorah.tsx` — les illustrations (SVG en JSX). Chacune expose `trigger()` (réaction au clic) via `ref`, accepte
  `still` (figée) et `enter` (jouer l'entrée).
- `src/presentation/components/molecules/m-doodle-renderer.tsx` — choisit l'illustration selon
  `art`, gère l'entrée 1×/jour, le clic et l'état figé (focus / réduction des animations).
- `src/presentation/components/molecules/m-doodle-logo.tsx` — illustration + icône d'info +
  dropdown (`m-doodle-card`).
- `app/styles/base/globals.scss` — animations CSS des doodles (classes préfixées `dd-`), variables
  de couleur de l'ombre par thème, gel sous réduction des animations.
- Topbar et accueil : affichent le doodle dès que l'occasion du jour a un dessin.

### 6.2 Données & persistance

- Registre en code, versionné. Aucun endpoint.
- `localStorage` `bym:doodle-seen` = `{ [doodleId]: "YYYY-MM-DD" }` : jour où l'entrée a joué.
  Marqué au montage de l'illustration ; l'entrée n'est jouée que si la clé n'est pas celle du jour.

### 6.3 Contraintes

- Aucune dépendance : SVG, animations CSS et Web Animations API. Les réactions au clic créent des
  éléments SVG temporaires, retirés à la fin de leur animation.
- Le dessin (grain compris) est calculé une fois par module avec une graine fixe : rendu identique
  à chaque visite, aucun mismatch d'hydratation (le rendu est de toute façon client-only, monté
  après résolution).
- Identifiants SVG (dégradés, masque) préfixés par un identifiant d'instance : plusieurs doodles
  peuvent coexister dans la page.
- Aucune animation sur des éléments filtrés ou à mode de fusion (fluidité mobile).

## 7. Critères d'acceptation

- [ ] Sans occasion dessinée : logo strictement inchangé.
- [ ] Un dimanche hors Pessah : la Bible remplace le logo (topbar et accueil), clair et sombre.
- [ ] Du 22 au 29 avril 2027 : le buisson ardent remplace le logo, y compris le dimanche 25.
- [ ] Une occasion active sans dessin ne masque pas la Bible du dimanche.
- [ ] Entrée jouée une seule fois par jour et par doodle.
- [ ] Bible : bord haut plus étroit que le bord bas (perspective) ; pages lumineuses et faisceau sans rayons dont seule l'intensité varie ; une page tourne régulièrement, le signet se balance ; clic → rafale de pages + lumière plus forte + grand balancement amorti du signet.
- [ ] Buisson : flammes vivantes ; survol → flammes vers le curseur + grain avivé ; clic →
  embrasement puis retour.
- [ ] Du 25 décembre 2027 au 1er janvier 2028 : la ménorah remplace le logo, y compris le dimanche
  26 décembre et le 1er janvier ; le 2 janvier 2028 (dimanche), la Bible revient.
- [ ] Ménorah : sept lampes sur des branches en arc, posée au sol (ni flottement ni ombre qui
  respire) ; flammes jaunes avec lueur et halo marqués ; aucune réaction au survol ; clic → une
  goutte d'huile par lampe, du centre vers l'extérieur, chaque flamme se ravive ; aucune lampe ne
  s'éteint.
- [ ] Ombre (Bible, buisson) : grain bleu fixe, noyau qui grossit à la descente et rapetisse à la
  montée.
- [ ] Icône d'info (survol desktop / toujours au tactile) → dropdown ; Échap / clic extérieur
  ferment ; le clic sur l'illustration n'ouvre pas le dropdown.
- [ ] Mode focus et réduction des animations : illustration figée, aucune réaction.
- [ ] Passage de minuit : recalcul sans recharger.
- [ ] Aucune dépendance d'animation dans `package.json` ; `tsc --noEmit`, lint, contrôle
  d'architecture et `next build` OK.

## 8. Risques & questions ouvertes

- **Calendrier hébraïque** : table annuelle `hebrewManual` à compléter chaque année (dates 2027
  saisies le 2026-12-29 ; Hanoukka 2027 vérifiée sur hebcal : du 24 décembre 2027 au soir au
  1er janvier 2028 ; Hanoukka 2026 était déjà passée). Auto-conversion
  (`@hebcal/core`) — **ouvert**.
- **Lisibilité à petite taille** : à 72–80 px, le grain devient une texture fine plutôt qu'un
  pointillé visible. Acceptable ; à revoir si d'autres dessins plus détaillés arrivent.
- **Fréquence** : la Bible revient chaque dimanche — à surveiller (risque de banaliser l'effet).
- **Désactivation utilisateur** : réglage « Doodles » on/off — **ouvert**.
- **Décision moteur — SVG en code** (tranché le 2026-12-29) : Rive abandonné (aucun fichier n'a pu
  être produit) ; Lottie écarté (même problème d'outil de création) ; 3D (three.js, Spline) écartée
  (perd le style, poids, invisible à 80 px). Le SVG en code permet d'itérer sur le dessin sans
  outil externe.

## Hanoukka à date fixe (2026-12-31)

À la demande de l'utilisateur, le doodle de Hanoukka (ménorah) revient chaque année du 25 décembre au 1er janvier (`kind: "season"`), sans suivre les dates hébraïques. Il l'emporte sur le doodle du dimanche (priorité 100).

## Doodle puis logo, et feuille du doodle (2026-12-31)

À la demande de l'utilisateur, sur le modèle de Google et YouTube :
- **Rythme** (`m-doodle-logo.tsx`) : le doodle joue 6,5 s puis se fond dans le logo habituel, qui reste. Il revient à l'arrivée sur la page et, dans le lecteur, à chaque changement de chapitre. Pas de boucle pendant la lecture. En mode focus, le logo seul. Avec « Réduire les animations », le passage se fait sans fondu.
- **Point de couleur** sur le coin du logo pendant l'occasion ; le logo garde son lien vers l'accueil.
- **Feuille du doodle** (`m-doodle-sheet.tsx`, remplace le menu de l'icône d'info, retirée) : toucher le doodle ou le point l'ouvre. Le dessin en grand (il rejoue son entrée et réagit au toucher), le nom, l'explication, les versets en pastilles, puis « Source » avec le lien Wikipédia (`source` des occasions). La Bible du dimanche n'a pas de source.
- **Ménorah** : cadre élargi (`-14 -12 128 134`), elle occupe environ 80 % de la hauteur.
- **Correctif iPhone (0.18.1)** : dans un `<button>`, Safari calculait mal la largeur du dessin (`aspect-ratio`) et le centrait au milieu de la barre. Le doodle du logo est maintenant un bloc `role="button"`, et chaque dessin est calé à gauche de son cadre (`preserveAspectRatio="xMinYMid meet"`).

- **Taille et point (2026-12-31)** : à la demande de l'utilisateur, le point de couleur sur le coin du logo est retiré : la feuille du doodle s'ouvre en touchant le dessin pendant qu'il joue. Le doodle prend la hauteur du logo (barre du lecteur `h-10 md:h-11`, accueils `h-11`, grand accueil inchangé) : il remplace le logo à la même taille, sans déborder de la barre.
