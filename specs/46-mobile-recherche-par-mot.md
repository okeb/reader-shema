# Spec 46 — Recherche : des références et des mots

> **Statut** : Livré sur develop (2026-12-31) · **Priorité** : 🟠 Moyenne · **Effort** : M · **Dépendances** : `GET /search` de `shema-api` (existe déjà)
>
> Modification **M4** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Aujourd’hui, la recherche ne comprend que les références : « foi » répond « Référence introuvable ».

## 2. Valeur utilisateur

On retrouve un verset dont on ne connaît qu’un mot.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : l’évolution de l’API elle-même.

## 4. Comportement et écrans

```text
+------------------------------------+
| Rechercher                       X |
| ( péchés                         ) |
+------------------------------------+
| 6 versets pour « péchés »          |
| Marc 1:4                           |
| ... la rémission des [péchés].     |
+------------------------------------+
| Marc 2:5                           |
| ... tes [péchés] sont remis.       |
+------------------------------------+
```

- Garder la recherche par référence telle qu’elle est (« Mc 1:7 », « genese 3:12-20 »).
- Si le texte n’est pas une référence, chercher le mot dans la version affichée, sans tenir compte des accents ni des majuscules.
- Montrer le nombre de résultats et surligner le mot trouvé. Le verset s’affiche dans la police de lecture, pas en petit texte gris.
- Le curseur d’écriture du champ prend la couleur d’accent choisie ([spec 20](20-accent-color.md)), sur téléphone et ordinateur. Les champs de filtre (livres, icônes d’étude) font de même.
- Champ vide : afficher « Lus récemment », avec « Effacer » comme aujourd’hui.
- Toucher un résultat ouvre le chapitre, place le verset au milieu de l’écran et le signale deux secondes.

**L’API est prête.** `GET /search?q=…&version=bym` existe dans `shema-api`, avec les index BYM, LSG et Darby. Il reste à la brancher dans la palette de recherche et la page `/search`.

- Une référence répond avec `mode: "reference"`, un texte libre avec une recherche par mots-clés et par sens.
- Si la recherche par sens est indisponible, l’API se replie seule sur les mots-clés.
- La requête fait 2 à 200 caractères, et la réponse 50 versets au plus.
- La recherche par référence reste faite sur l’appareil, sans réseau.

## 5. Fichiers à modifier

- `src/presentation/components/organisms/o-command-palette.tsx`
- `src/presentation/components/organisms/o-search-page.tsx`
- `src/infrastructure/api/bible-api.ts`

## 6. Critères d'acceptation

- [x] « foi » donne des versets ; « Mc 1:7 » ouvre toujours le bon passage

## 7. Décisions

- **Panneau** : d'après la maquette du prototype envoyée par l'utilisateur, au style du dock. Titre « Rechercher » en serif et X ; champ arrondi, cerné d'orange quand il a le focus, « Marc 2:5, paralytique… » ; champ vide : « Lus récemment » (sans doublon, avec « Effacer ») et « À essayer » (Jean 3:16, berger, lumière, pardon). Sur téléphone, il s'ouvre en haut de l'écran, au-dessus du clavier, et le dock s'efface ; sur ordinateur, fenêtre centrée (⌘K), même surface sombre que la barre du verset.
- **Clavier ouvert d'emblée (2027-01-01)** : à la demande de l'utilisateur, toucher « Rechercher » dans le dock donne le focus au champ pendant le toucher lui-même, pour que le clavier du téléphone s'ouvre directement (iOS refuse un focus donné plus tard).
- **Référence ou mot** : une référence complète (livre et chapitre) se résout sur l'appareil, sans réseau. Sinon le texte part vers `GET /search` au bout de 300 ms sans frappe. Un nom de livre seul (« marc ») propose « Aller à Marc 1 » et cherche aussi le mot.
- **50 versets** : l'API en rend 10 par défaut ; on demande `limit=50`. À 50, le compte dit « Les 50 versets les plus proches de … ».
- **Tri** : l'API rapproche « foi » de « fois ». Les versets qui contiennent le plus de mots de la requête, sous leur forme ou de leur famille (« péché » pour « péchés », « pardonnés » pour « pardonner »), passent devant ; à égalité, l'ordre de l'API. Les petits mots (« les », « de »…) ne comptent pas.
- **Surlignage** : les mêmes règles surlignent les mots trouvés ; un mot de trois lettres ou moins doit être exact.
- **Verset ouvert** : comme partout dans le lecteur, `?v=` place le verset au milieu de l'écran et le garde signalé (décision de la spec 52), plutôt que deux secondes.
- **Hors ligne** : « La recherche par mot demande une connexion. »

## 8. Réalisation (2026-12-31)

- Domaine : `search-hit.entity.ts`, `word-search.service.ts` (`searchTerms`, `wordMatches`, `markMatches`, `rankHits`).
- Requête `SearchVerses` (interface, classe, handler, fabrique `createSearchVersesQuery`), `IBibleRepository.searchVerses`, `bible-api.ts` `searchVerses` : le livre abrégé de l'API (« Mc. ») est ramené à notre identifiant par `resolveBookId`.
- Présentation : `use-word-search.ts`, `use-passage-search.ts`, et l'organisme `o-passage-search.tsx`, commun à la palette (`o-command-palette.tsx`) et à la page `/search` (`o-search-page.tsx`).

