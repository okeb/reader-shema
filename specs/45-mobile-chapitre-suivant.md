# Spec 45 — Chapitre suivant : la suite s’offre en fin de lecture

> **Statut** : Livré (2026-12-31) · **Priorité** : 🔴 Haute · **Effort** : S · **Dépendances** : spec 44 (dock)
>
> Modification **M3** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Aujourd’hui, rien ne propose la suite sous le dernier verset : il faut remonter chercher les flèches.

## 2. Valeur utilisateur

Continuer sa lecture ne demande plus de remonter ni d’ouvrir un menu.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : la lecture en défilement continu.

## 4. Comportement et écrans

```text
+------------------------------------+
| 28 Dernier verset du chapitre.     |
|                                    |
| +--------------------------------+ |
| | Lire la suite                3 | |
| | L'homme à la main sèche     -> | |
| +--------------------------------+ |
|         Revenir à Marc 1           |
|                                    |
| (Carnet)( < Rechercher [>] )( Aa ) |
+------------------------------------+
```

- Ajouter la carte « Lire la suite » avec le numéro et le premier intertitre du chapitre suivant.
- Colorer la flèche › dans l’accent quand le lecteur arrive en bas.
- Permettre le balayage horizontal pour changer de chapitre. L’ignorer à moins de 28 px des bords, réservés au geste « retour » du téléphone.
- Ouvrir le nouveau chapitre en haut de page.
- Au dernier chapitre d’un livre, proposer le livre suivant. Ce cas n’est pas dans le prototype.

## 5. Fichiers à modifier

- `src/presentation/components/organisms/o-reader-content.tsx`
- `src/presentation/components/templates/t-reader.tsx`

## 6. Critères d'acceptation

- [ ] En fin de Marc 1, un toucher ouvre Marc 2 en haut de page
- [ ] Le balayage change de chapitre sans gêner le geste « retour »

## 7. Décisions

- **Téléphone seulement** (sous `md`) : `m-next-chapter-card.tsx` en fin de chapitre, et le balayage (`use-chapter-swipe`) sur pointeur tactile.
- Balayage : un doigt, |dx| > 70 px et |dx| > 2 |dy|, ignoré à moins de 28 px des bords. Désactivé pendant une sélection, avec le panneau Strong, en vue parallèle, et pendant une sélection de texte.
- L'ordre des livres suit le canon du lecteur (`BIBLE_BOOKS`) : la carte du dernier chapitre propose le livre suivant dans cet ordre.
- Chapitre suivant et précédent : `nextChapterOf` et `prevChapterOf` (`reader-helpers`), partagés par le dock, la carte et les raccourcis.

- **Carte revue (2026-12-31)** : à la demande de l'utilisateur (« pas harmonieux »), la grande carte orange de 190 px au chiffre géant devient une carte sobre `bg-foreground/[0.05]` `rounded-[22px]` : numéro du chapitre suivant dans une tuile orange (`bg-primary/[0.12]`, serif 26), « Lire la suite · chapitre N » en 13 px, intertitre en serif 18 en entier, flèche ronde orange de 44 px. « Revenir à … » devient une pastille avec une flèche.
- **Proposition C retenue (2026-12-31)** : sur trois propositions (barre du dock, fin de chapitre façon livre, précédent / suivant), l'utilisateur choisit C. Grille de trois colonnes : « Précédent · Marc 1 » sur une colonne (`bg-foreground/[0.05]`), « Suivant · Marc 3 » sur deux (`bg-primary/[0.14]`, libellé orange 12 px, intertitre serif 16), coins de 18 px, 108 px de haut. Seule, une tuile prend les trois colonnes.
- **Tuile « Suivant » (2026-12-31)** : à la demande de l'utilisateur, même style que « Précédent » (fond neutre, « Suivant » 12 px au-dessus de « Marc 3 » 15 px, intertitre 13 px dessous, texte aligné à droite, flèche en haut à droite). Comme le bouton « Next » d'une documentation, elle passe en orange vif (`bg-primary`) au toucher et quand on arrive tout en bas de la page (`useAtPageEnd`, même zone de 160 px que le dock).
- **Entrée du chapitre (2026-12-31)** : à la demande de l'utilisateur, le fondu montant des versets rejoue à chaque changement de chapitre (le conteneur du texte a pour clé `livre:chapitre` ; sans elle, les blocs gardaient leurs clés et rien ne bougeait). Un peu plus vif : 380 ms, 45 ms de décalage par verset, plafonné au 12ᵉ.
- **Orange léger (2026-12-31)** : à la demande de l'utilisateur, tout en bas de la page la tuile prend `bg-primary/[0.14]` et un texte orange, plutôt que l'orange vif qui faisait croire à une sélection ; l'orange vif reste au toucher.
- **Tuile « Précédent » (2027-01-01)** : à la demande de l'utilisateur, la flèche, « Précédent » puis le chapitre s'empilent en haut de la tuile (`justify-start`), au lieu d'être repoussés en bas ; « Livre précédent » quand le chapitre précédent est dans un autre livre.
  La tuile « Suivant » est calée en haut de la même façon (`justify-start`, `p-3.5`), pour que les deux noms de chapitre tombent sur la même ligne.
