# Spec 46 — Recherche : des références et des mots

> **Statut** : Proposé · **Priorité** : 🟠 Moyenne · **Effort** : M · **Dépendances** : `GET /search` de `shema-api` (existe déjà)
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

- [ ] « foi » donne des versets ; « Mc 1:7 » ouvre toujours le bon passage

## 7. Questions ouvertes

Aucune à ce jour.
