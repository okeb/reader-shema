# Spec 54 — Questions : lire en cherchant

> **Statut** : En cours (code prêt, textes à relire) · **Priorité** : 🟠 Moyenne · **Effort** : M + éditorial · **Dépendances** : spec 19 (quiz), doctrine 00, [PR #2](https://github.com/okeb/reader-shema/pull/2) (questions réécrites)
>
> Modification **M12** de la [refonte mobile](42-refonte-mobile.md) · [prototype](https://claude.ai/artifact/AUCSAXXGMFKDTCA7USqoV9) (accès privé, chapitre Genèse 2)

## 1. Objectif

**Aujourd'hui :** une carte au-dessus du titre demande de choisir entre trois réponses, avant même d'avoir lu. On peut deviner, être jugé (« Raté »), puis passer à autre chose sans ouvrir le texte.

**Demain :** la question invite à chercher la réponse dans le chapitre. On répond en touchant le verset. L'explication s'ouvre là, sous le texte qui répond.

## 2. Valeur utilisateur

Le lecteur lit avec une question en tête, et c'est le texte qui lui répond.

## 3. Périmètre

- **Inclus** : la question à repérer ; le quiz à choix, déplacé après le texte ; le tri des 27 questions ; le réglage commun.
- **Exclu** (pour cette itération) : score, félicitations, série de jours ; questions produites automatiquement ; plus d'une question par chapitre ; l'ordinateur, qui garde la carte actuelle.

## 4. Deux formes, une seule par chapitre

| Forme | Quand | Où |
| --- | --- | --- |
| **À repérer** | Un verset donne la réponse | Sous le titre du chapitre, avant le texte |
| **Au choix** | La réponse demande un mot grec ou hébreu, une comparaison, ou tout le chapitre | Après le dernier verset, avant les tuiles précédent / suivant |

Une question au choix vient après le texte : la poser avant oblige à deviner.

## 5. Question à repérer

### 5.1 Écrans

Maquettes de l'utilisateur du 2027-01-01 (Genèse 2, sur iPhone).

```text
1. L'INVITATION : une ligne discrète, qui ne repousse presque plus le texte
+------------------------------------+
| 2  Genèse                          |
|    Chapitre 2                      |
| +--------------------------------+ |
| | (pomme) À repérer en lisant  X | |
| |         Quel était le fruit    | |
| |         défendu ?              | |
| +--------------------------------+ |
| L'homme dans le jardin             |
| 7 L'Éternel Dieu forma l'homme...  |
+------------------------------------+

2. PENDANT LA RECHERCHE : la barre prend la place du dock
+------------------------------------+
| 9 L'Éternel Dieu fit pousser...    |
| +--------------------------------+ |
| | Quel était le fruit défendu ?  | |
| | Lis, puis touche le verset     | |
| | qui répond.                    | |
| | (Un indice) (Montrer) (Arrêter)| |
| +--------------------------------+ |
+------------------------------------+

3. UN VERSET PROCHE A ÉTÉ TOUCHÉ
| | Tu brûles : l'arbre est là.    | |
| | Mais l'interdit, pas encore.   | |

4. LA RÉPONSE, SOUS LE VERSET 17 : une carte orange
+------------------------------------+
| 17 mais tu ne mangeras pas...      |
| +--------------------------------+ |
| |        ( ? )  contour vide     | |
| | Le texte ne le nomme jamais.   | |
| | Pas de pomme : seulement       | |
| | « l'arbre de la connaissance   | |
| | du bien et du mal ».           | |
| | La pomme vient sans doute...   | |
| | [     Garder ce verset      ]  | |
| +--------------------------------+ |
+------------------------------------+

5. SANS JOUER : une pastille au verset qui répond
| 17 mais tu ne mangeras pas ... tu  |
| mourras. (Et la pomme ?)           |

6. AU RETOUR SUR LE CHAPITRE
| | ( ? )  La réponse est au       X | |
| |        verset 17               | |
| |        Quel était le fruit ... | |
```

### 5.2 Comportement

- Toucher l'invitation lance la recherche. La barre de recherche remplace le dock et reste visible quand on fait défiler. Le texte garde assez de marge en bas pour que le dernier verset ne soit pas caché.
- Pendant la recherche, toucher un verset répond. Il n'ouvre pas le panneau du verset. « Arrêter » rend le toucher normal.
- **Verset qui répond** : la recherche s'arrête, l'explication s'ouvre dessous et la page y défile.
- **Verset proche** : la barre donne sa piste (« Vous brûlez… »).
- **Autre verset** : « Pas ici. Continuez à lire. », ou « Vous êtes passé devant. Remontez un peu. » après le dernier verset qui répond. Jamais de rouge, jamais « Raté ».
- **Un indice** : dit quoi chercher, sans donner le numéro du verset.
- **Montrer** : mène à la réponse. L'explication est la même que si on l'avait trouvée.
- **Garder ce verset** : ouvre le panneau du verset (surligner, note, étude), comme un toucher normal.
- **Sans jouer** : celui qui lit sans lancer la recherche trouve, à la fin du verset où s'ouvre l'explication, une petite pastille (« Et la pomme ? » en Genèse 2, « Et la réponse ? » ailleurs). Un toucher montre la réponse, comme « Montrer ». La pastille disparaît pendant la recherche et une fois la réponse vue.
- La croix masque la question de ce chapitre, avec un message « Question masquée ».
- Changer de chapitre, revenir à l'accueil ou lancer « Paroles de » arrête la recherche.
- Rien ne s'ouvre tout seul et rien ne bloque la lecture.

### 5.3 Le dessin

Chaque question a un petit dessin en couleur (émoji Fluent), à gauche de l'invitation. Avant la réponse, il ne doit pas la souffler. Pour Genèse 2, c'est un piège voulu : au bon verset, la pomme tombe et laisse un contour vide, en pointillés, avec un point d'interrogation. Ce contour remplace ensuite la pomme dans l'invitation. Si le dessin trahit la réponse, en prendre un neutre.

### 5.3 bis Apparence (maquettes du 2027-01-01)

- **Invitation** : carte gris clair (`bg-foreground/[6%]`), coins de 26 px, serrée (12 px en haut et en bas), dessin de 48 px à gauche, « À repérer en lisant » en 14 px atténué, question en 17 px semi-gras, croix à droite. Peu d'écart avec le titre au-dessus et le texte en dessous.
- **Barre** : inchangée (surface du dock, question en serif 18 px, trois pastilles).
- **Réponse** : carte pleine de la couleur principale, texte sombre. Le dessin centré en haut, le titre en serif gras 24 px, l'explication en 15 px, un paragraphe par idée, et « Garder ce verset » en bouton sombre sur toute la largeur.
- L'app tutoie : « Lis, puis touche le verset qui répond. »

### 5.4 Accessibilité

- La barre annonce les pistes (`aria-live="polite"`). Après la réponse, le focus va à l'explication.
- Boutons de 44 px au moins, texte de 16 px environ.
- Au clavier, Entrée sur un verset répond et Échap arrête la recherche.
- Si le téléphone réduit les animations, l'explication apparaît sans mouvement, la pomme ne tombe pas (le contour s'affiche directement) et le défilement est immédiat.

## 6. Question au choix

La carte actuelle est gardée, avec quatre changements :

1. Elle passe après le dernier verset.
2. « Raté » devient « Pas tout à fait » (déjà dans la PR #2). Pas de fond rouge.
3. « Bonne réponse ! » devient « C'est bien ça ». L'explication compte plus que le verdict.
4. « Voir le verset » reste, et mène au texte.

## 7. Tri des 27 questions

Les textes viennent de la PR #2. Les versets ci-dessous ont été vérifiés dans la LSG et la BYM. Les pistes et les indices restent à écrire et à relire.

**À repérer (19)**

| Chapitre | Question | Versets qui répondent |
| --- | --- | --- |
| Genèse 2 | Quel était le fruit défendu ? | 16, 17 |
| Genèse 3 | Où est l'homme pendant que le serpent parle à la femme ? | 6 |
| Genèse 4 | Que fait Dieu avant que Caïn tue Abel ? | 6, 7 |
| Genèse 12 | Quel âge a Abram quand il quitte Charan ? | 4 |
| Genèse 22 | Qui porte le bois jusqu'au lieu du sacrifice ? | 6 |
| Exode 14 | En combien de temps la mer s'ouvre-t-elle ? | 21 |
| Exode 20 | Par quoi commencent les dix paroles ? | 2 |
| Josué 6 | Combien de tours de Jéricho le peuple fait-il en tout ? | 3, 4 |
| 1 Samuel 17 | Avec quelle épée David coupe-t-il la tête du Philistin ? | 51 |
| Psaume 23 | À quel moment David cesse-t-il de parler de Dieu pour lui parler ? | 4 |
| Matthieu 7 | Laquelle des deux maisons subit la tempête ? | 25, 27 |
| Matthieu 11 | Que fait demander Jean-Baptiste depuis sa prison ? | 3 |
| Jean 20 | Pour qui Marie prend-elle Jésus devant le tombeau ? | 15 |
| Actes 9 | De quoi Saul tombe-t-il sur la route de Damas ? | 4 |
| Romains 10 | Qu'est-ce qui vient juste avant croire ? | 14, 17 |
| Romains 14 | Quel désaccord Paul cherche-t-il à apaiser ? | 2, 5 |
| Hébreux 11 | Ces exemples de foi ont-ils reçu ce qui leur était promis ? | 13, 39 |
| Jacques 1 | À qui ressemble celui qui écoute la parole sans la pratiquer ? | 23, 24 |
| Apocalypse 21 | Dans quel sens se fait la rencontre finale ? | 2, 3 |

**Au choix (8)** : Exode 3, Psaume 1, Matthieu 5, Luc 15, Jean 3, Romains 8, Romains 12, 1 Corinthiens 13.

**Commencer par Genèse 2 seul**, le vérifier sur un vrai téléphone, puis ajouter les autres.

### Règles pour écrire une question

- La réponse apprend quelque chose : une idée reçue corrigée, un détail que l'on survole, un mot d'origine.
- Elle se vérifie dans le texte. Ce qui vient d'ailleurs (histoire, étymologie) est dit comme tel.
- L'explication tient en trois phrases. Elle ne dit pas au lecteur ce qu'il doit croire.
- L'indice et les pistes n'énoncent jamais la réponse.
- Une personne relit chaque question avant sa mise en ligne.

### Selon la traduction

Les questions de la PR #2 emploient les mots et les noms de la BYM (Yitzhak, Shaoul). Affichées avec la LSG, elles dérouteraient.

- Question, indice et pistes : prévoir les noms de la BYM et les noms usuels.
- Citation dans l'explication : prise dans la version affichée. À défaut, le nom de la version est écrit.
- Si une version numérote autrement et que le verset manque, la question ne s'affiche pas.

## 8. Spécification technique

### 8.1 Données

`quiz.ts` garde ses 27 questions au choix : l'ordinateur continue de les afficher. Deux tables s'y ajoutent, par identifiant de question.

```ts
// quiz-find.ts : absente de cette table, la question reste au choix
interface FindData {
  title: string;                  // « Le texte ne le nomme jamais. »
  answerVerses: number[];         // [16, 17]
  showAt: number;                 // 17 : l'explication s'ouvre dessous
  clue: string;
  near?: Record<number, string>;  // { 9: "Tu brûles…" }
  trap?: boolean;                 // le dessin est un piège : la pomme tombe, il reste un contour vide
  peek?: string;                  // « Et la pomme ? » : pastille pour qui lit sans jouer
}

// quiz-usual.ts : textes avec les noms usuels, pour la LSG et la Darby
interface UsualTexts { prompt?: string; choices?: QuizChoice[]; explanation?: string }
```

L'app tutoie : les pistes et les indices aussi.

### 8.2 Persistance

- `bym:quiz-seen` est gardé : vrai quand la réponse a été vue, trouvée ou montrée.
- La question masquée est une nouvelle donnée, `bym:quiz-hidden` (`{ [id]: true }`), dans un store à part. Employer `mergeField` pour la relecture, comme les autres stores.
- Le réglage `quizEnabled` existe. Il vaut pour les deux formes. Libellé : « Questions en lisant », « Sur quelques chapitres ». Le rallumer fait réapparaître les questions masquées.
- Aucune trace du nombre d'essais.

### 8.3 Fichiers

| Fichier | Changement |
| --- | --- |
| `src/shared/constants/quiz-find.ts` | Nouveau : tri, indices et pistes |
| `src/shared/constants/quiz-usual.ts` | Nouveau : noms usuels |
| `src/presentation/hooks/use-find-question.ts` | Nouveau : recherche en cours, piste, réponse |
| `src/presentation/components/molecules/m-find-question.tsx` | Nouveau : invitation et renvoi |
| `src/presentation/components/molecules/m-find-question-bar.tsx` | Nouveau : barre à la place du dock |
| `src/presentation/components/molecules/m-find-answer.tsx` | Nouveau : explication sous le verset, carte orange |
| `src/presentation/components/atoms/a-find-drawing.tsx` | Nouveau : dessin de la question, contour vide et chute de la pomme |
| `src/presentation/stores/quiz-hidden.store.ts` | Nouveau : questions masquées |
| `src/presentation/components/molecules/m-book-info-panel.tsx` | Au téléphone, n'affiche plus la carte au-dessus du titre |
| `src/presentation/components/organisms/o-reader-content.tsx` | Toucher un verset répond ; explication après `showAt` ; carte au choix en fin de texte |
| `src/presentation/components/templates/t-reader.tsx` | Passe la question, arrête la recherche au changement de chapitre |

L'explication s'insère dans les deux mises en page, « verset par verset » et « au fil ». Dans la seconde, elle coupe le paragraphe après le verset, sans modifier le texte.

## 9. Critères d'acceptation

- [ ] En Genèse 2, on peut lire tout le chapitre sans toucher à la question
- [ ] Toucher le verset 9 donne une piste ; toucher le 16 ou le 17 ouvre l'explication sous le 17
- [ ] « Montrer » ouvre la même explication
- [ ] Sans lancer la recherche, la pastille « Et la pomme ? » au bout du verset 17 ouvre l'explication
- [ ] Au bon verset, la pomme tombe et laisse un contour vide avec un point d'interrogation (sauf animations réduites)
- [ ] L'invitation et la réponse suivent les maquettes du 2027-01-01
- [ ] Pendant la recherche, toucher un verset n'ouvre pas le panneau du verset ; après « Arrêter », si
- [ ] Après un rechargement, la question trouvée renvoie au verset 17 et la question masquée reste masquée
- [ ] En Jean 3, la carte au choix est après le dernier verset, et rien n'est au-dessus du titre
- [ ] Aucun chapitre n'affiche deux questions
- [ ] « Questions en lisant » coupé, aucune question n'apparaît
- [ ] Avec la LSG, aucune question ne montre un nom propre à la BYM
- [ ] Les mots « Raté », « score » et « Bravo » n'apparaissent nulle part

## 10. Questions ouvertes

- **Relecture :** qui relit les 27 questions, puis les indices et les pistes ?
- **Ordre avec la PR #2 :** la fusionner d'abord, une fois relue. Cette spec part de ses textes.
