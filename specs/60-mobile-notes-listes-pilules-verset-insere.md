# Spec 60 — Carnet : notes en listes, pilules et verset inséré

> **Statut** : En cours · **Priorité** : 🟠 Moyenne · **Effort** : S–M · **Dépendances** : [spec 24](24-consulter-note-lecture-seule.md), [spec 34](34-index-notes-selection.md), [spec 39](39-sync-sans-chiffrement.md), [spec 48](48-mobile-carnet.md)
>
> Itération de l'onglet Notes du carnet (M6/spec 48), à la suite d'une revue avec Oliver (2027-01) : « on ne peut pas consulter nos notes, et on ne retrouve pas les versets qu'on vient de lire ».

## 1. Objectif

Consulter ses notes sans les modifier, retrouver en un coup d'œil les notes liées à la sélection en cours, et citer un verset dans le corps d'une note sans dupliquer la donnée.

## 2. Valeur utilisateur

La note se relit d'un coup d'œil, la note liée à ce qu'on vient de lire se repère tout de suite, et citer « cette phrase m'a parlé » ne coûte qu'un champ déjà là.

## 3. Comportement

```text
ONGLET NOTES                          PAGE DE LA NOTE (chevron)
+--------------------------------+    +------------------------------------+
| Jésus guérit un paralytique    |    | ← Retour aux notes                 |
| (Mc 2:5) (Mc 2:9)              |    |                                    |
| --------------------------------   | Mc 2:5                             |
| Le shabbat, Seigneur du sabbat |    | « Enfant, tes péchés sont          |
| (Mc 2:27)                      |    |  pardonnés » — (Marc 2:5)          |
| --------------------------------   |                                    |
| ...                            |    | [Mc 2:5]  Tes péchés te sont       |
|                                |    |           pardonnés, mon enfant.   |
|                                |    | --------------------------------   |
|                                |    | [Mc 2:9]  ...                      |
|                                |    |                                    |
|                                |    | ( Modifier )                       |
+--------------------------------+    +------------------------------------+
```

- **Onglet Notes seulement**, cette itération. Études et Surlignés garderont leurs présentations ; l'extension se fera après relecture.
- **Liste à séparateurs** (filet entre notes, pas de carte). Toucher le corps de la note ouvre toujours l'éditeur.
- **Pilules de versets** : chaque verset associé est une pilule légère ; elle ouvre le passage. La pilule **vive = un verset de la sélection courante en lecture**, au moment où le carnet s'ouvre. Sans sélection active, toutes les pilules restent légères.
- **Chevron → page de la note** : la note en lecture seule (flux spec 24) — texte complet, puis chaque verset en **pilule vive** avec son texte : « cette fois, on voit le(s) verset(s) ». Toucher une pilule y ouvre le passage ; « Modifier » ouvre l'éditeur ; le chevron de retour ramène à la liste.
- **Versets dans le corps d'une note** : associar un verset (champ existant « + Associer un verset ») insère au curseur — ou à la fin si l'éditeur n'a pas le focus — une ligne-citation `« texte du verset » — (Référence)`, sauf si la note cite déjà la référence. La citation reste du **texte simple** : la référence structurée (`verses: VerseRef[]`) reste la seule source de vérité, la pilule suit.

## 4. Pourquoi pas un vrai WYSIWYG (décision)

1. Les versets sont déjà structurés : des refs enfouies dans le texte feraient deux sources de vérité (inline vs `verses`), ambiguïté pour la sync (spec 39), la recherche et l'export (spec 08).
2. Un éditeur riche (contentEditable) est fragile sur mobile (claviers, IME, paste, undo) et lourd à maintenir ; hors ligne, les conflits d'édition sur texte riche ne sont pas arbitrés.
3. Le pipeline de révision du texte (spec 40) : une citation inline figée vieillit mal ; une référence structurée reste vivante.

Le couple pilule + page de la note + insertion au curseur donne le geste voulu sans rich-text.

## 5. Fichiers

- `src/presentation/components/organisms/o-notebook-sheet.tsx` — NotesTab en listes, NoteConsult
- `src/presentation/components/molecules/m-note-editor.tsx` — insertion de la ligne-citation
- `src/presentation/components/templates/t-reader.tsx` — ids de la sélection courante passés au carnet

## 6. Critères d'acceptation

- [ ] L'onglet Notes affiche des notes séparées par un filet ; plus de cartes
- [ ] Toucher le corps de la note ouvre l'éditeur ; le chevron ouvre la page de la note
- [ ] Sur la page de la note, les versets apparaissent en pilules vives avec leur texte
- [ ] Les pilules des versets de la sélection en cours sont vives à l'ouverture du carnet
- [ ] Associer un verset insère la ligne-citation au curseur ; la pilule suit la ref structurée
- [ ] Une référence déjà citée n'est pas insérée une seconde fois
- [ ] Études et Surlignés ne changent pas
