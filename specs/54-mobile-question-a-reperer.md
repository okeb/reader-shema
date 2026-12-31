# Spec 54 — Question à repérer : lire en cherchant

> **Statut** : Proposé · **Priorité** : 🟢 Basse · **Effort** : M + éditorial · **Dépendances** : spec 19 (quiz), doctrine 00
>
> Modification **M12** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé)

## 1. Objectif

Sur quelques chapitres choisis, une question invite à chercher la réponse dans le texte. Exemple en Genèse 2 : « Quel était le fruit défendu ? »

## 2. Valeur utilisateur

Une question en tête rend la lecture plus attentive.

## 3. Périmètre

- **Inclus** : le comportement décrit ci-dessous, sur mobile.
- **Exclu** (pour cette itération) : le score ; le remplacement du quiz de fin de chapitre.

## 4. Comportement et écrans

```text
EN HAUT DU CHAPITRE
+------------------------------------+
| 2  Genèse                          |
|    Chapitre 2                      |
|                                    |
| (dessin) À repérer en lisant      X|
|          Quel était le fruit       |
|          défendu ?                 |
+------------------------------------+

PENDANT LA RECHERCHE
+------------------------------------+
| 9 L'Éternel Dieu fit pousser...    |
|                                    |
| +--------------------------------+ |
| | Quel était le fruit défendu ?  | |
| | Lisez, puis touchez le verset  | |
| | qui répond.                    | |
| | (Un indice) (Montrer) (Arrêter)| |
| +--------------------------------+ |
+------------------------------------+

LA RÉPONSE, SOUS LE VERSET 17
+------------------------------------+
| (dessin)                           |
| Le texte ne le nomme jamais.       |
| Pas de pomme : seulement « l'arbre |
| de la connaissance du bien et du   |
| mal ».                             |
+------------------------------------+
```

- Toucher un verset proche donne une piste (« Vous brûlez »). Toucher un verset qui répond ouvre l’explication.
- « Montrer » mène à la réponse sans chercher. Rien ne bloque jamais la lecture.
- Ni score, ni félicitations, ni série de jours.
- La croix masque la question ; un réglage masque toutes les questions.
- Une fois trouvée, la question devient un renvoi vers le verset.
- Une question par chapitre au plus, et seulement si la réponse apprend quelque chose. Le quiz de fin de chapitre reste en place.

## 5. Fichiers à modifier

- `src/presentation/components/organisms/o-reader-content.tsx`
- `src/presentation/stores/reader-preferences.store.ts`
- Plus un composant à créer

## 6. Critères d'acceptation

- [ ] En Genèse 2, on peut lire tout le chapitre sans jamais répondre à la question

## 7. Questions ouvertes

Aucune à ce jour.
