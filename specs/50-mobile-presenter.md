# Spec 50 — Présenter : l’aide-mémoire de celui qui parle

> **Statut** : Livré sur develop (2026-12-31) · **Priorité** : 🟢 Basse · **Effort** : M · **Dépendances** : [spec 49](49-mobile-etude.md)
>
> Modification **M8** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

« Présenter » affiche l’étude en plein écran, sur fond sombre, un verset à la fois.

## 2. Valeur utilisateur

Celui qui parle devant un groupe retrouve son verset et sa note d’un coup d’œil.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : la projection sur un second écran.

## 4. Comportement et écrans

**Ouverture**

```text
+------------------------------------+
| Quitter              [Notes] A- A+ |
|                                    |
| Le pardon                          |
+------------------------------------+
| Marc 1:4                    1 note |
+------------------------------------+
| Marc 2:5                    1 note |
+------------------------------------+
| Marc 3:5                           |
+------------------------------------+
| ( < )     3 versets          ( > ) |
|        Premier : Marc 1:4          |
+------------------------------------+
```

**Verset**

```text
+------------------------------------+
| Quitter              [Notes] A- A+ |
|                                    |
| Le pardon                          |
| Marc 2:5                           |
| TEXTE DU VERSET                    |
| EN TRÈS GRAND                      |
|                                    |
|   | Ma note, en aide-mémoire.      |
| ======================------------ |
| ( < )      2 sur 3           ( > ) |
|        Ensuite : Marc 3:5          |
+------------------------------------+
```

- L’ouverture montre le titre, les versets et leur nombre de notes. Un verset sans note n’affiche rien.
- Toucher une ligne va droit à ce verset.
- Avancer se fait par les flèches, le balayage ou le clavier (→, ←, Page suivante, Page précédente).
- « Notes » masque les notes et leur nombre, pour montrer l’écran à d’autres.
- A− et A+ règlent la taille du texte, gardée d’une fois à l’autre.
- L’écran ne se met pas en veille (Wake Lock). Si le téléphone refuse, la présentation continue sans message.
- « Quitter » ramène à l’étude.
- La note s’affiche sous un filet, avec un crayon et sans cadre. « Notes » passe en orange, sans fond, quand elles sont visibles.

## 5. Fichiers à modifier

- Nouveau composant

## 6. Critères d'acceptation

- [x] L’ordre choisi dans l’étude est celui de la présentation
- [x] L’écran reste allumé pendant la présentation (Wake Lock demandé ; non vérifié sur un vrai téléphone)

## 7. Décisions

- **Composant** : `o-study-presenter.tsx`, ouvert par « Présenter » en bas d'une étude du carnet (aussi sur ordinateur) ; « Quitter » ou Échap rouvre l'étude dans le carnet.
- **Toujours sombre** (`#141312`), quel que soit le thème.
- **Taille du verset** : six crans de 22 à 46 px (30 px au départ), gardés dans `bym:presenter` (`presenter.store.ts`). La barre et les boutons restent à l'échelle de l'app.
- **Notes** : chaque note sous le premier de ses versets dans l'ordre de l'étude, comme dans l'étude. « Notes » masque aussi leur nombre à l'ouverture.
- **Avancer** : flèches de 48 px, balayage d'au moins 60 px plus horizontal que vertical, → ← Page suivante Page précédente. « Précédent » sur le premier verset revient à l'ouverture. Une barre fine montre la progression.
- **Veille** : `navigator.wakeLock.request('screen')`, redemandé au retour sur l'onglet ; un refus passe en silence.

