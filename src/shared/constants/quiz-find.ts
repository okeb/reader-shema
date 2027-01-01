/**
 * Questions « à repérer » (spec 54) : la réponse se cherche dans le texte, en touchant un verset.
 * Une question du quiz absente de cette table reste une question au choix, posée après le chapitre.
 *
 * Règles : ni l'indice ni les pistes ne donnent la réponse, et aucun texte ne contient de nom propre
 * (ils changent selon la version). Chaque entrée est relue par une personne avant sa mise en ligne.
 */
export interface FindData {
  /** La réponse en une phrase, en tête de l'explication. */
  title: string;
  /** Versets qui répondent. */
  answerVerses: number[];
  /** L'explication s'ouvre sous ce verset. */
  showAt: number;
  /** Dit quoi chercher, sans numéro de verset. */
  clue: string;
  /** Pistes des versets proches. */
  near?: Record<number, string>;
  /** Le dessin est un piège (la pomme de Genèse 2) : au bon verset, il tombe et laisse un contour vide. */
  trap?: boolean;
  /** Pastille au bout du verset `showAt`, pour qui lit sans jouer (défaut : « Et la réponse ? »). */
  peek?: string;
}

/** Libellé de la pastille de qui lit sans jouer, quand la question n'en donne pas. */
export const DEFAULT_PEEK = 'Et la réponse ?';

export const FIND_QUESTIONS: Record<string, FindData> = {
  'genese:2': {
    title: 'Le texte ne le nomme jamais.',
    answerVerses: [16, 17],
    showAt: 17,
    clue: "Cherche l'endroit où une chose est interdite.",
    near: {
      7: "Le jardin n'est pas encore planté. Descends un peu.",
      8: 'Tu es dans le bon jardin. Continue.',
      9: "Tu brûles : l'arbre est là. Mais l'interdit, pas encore.",
      15: 'Tout près. Lis la suite.',
    },
    trap: true,
    peek: 'Et la pomme ?',
  },
  'genese:3': {
    title: 'Il est avec elle.',
    answerVerses: [6],
    showAt: 6,
    clue: 'Cherche le moment où le fruit change de main.',
    near: {
      1: 'La conversation commence ici. Continue.',
      4: 'Ils parlent encore. Avance un peu.',
      5: 'Tout près. Lis la suite.',
      7: 'Un verset trop loin.',
    },
  },
  'genese:4': {
    title: "Il l'avertit.",
    answerVerses: [6, 7],
    showAt: 7,
    clue: 'Cherche une parole dite avant le meurtre.',
    near: {
      5: 'Tout près. Lis la suite.',
      8: 'Trop tard : le meurtre a déjà eu lieu. Remonte un peu.',
      9: 'Cette question vient après le meurtre. Remonte un peu.',
    },
  },
  'genese:12': {
    title: 'Il a 75 ans.',
    answerVerses: [4],
    showAt: 4,
    clue: 'Cherche un nombre.',
    near: {
      1: 'Le départ est demandé. Son âge vient plus loin.',
      5: 'Le voyage a commencé. Remonte un peu.',
    },
  },
  'genese:22': {
    title: "C'est le fils.",
    answerVerses: [6],
    showAt: 6,
    clue: "Cherche où l'âne s'arrête, puis lis la suite.",
    near: {
      3: "Le bois est fendu et l'âne est prêt. Mais qui le porte à la fin ?",
      5: "Quelqu'un reste en bas. Lis la suite.",
      7: 'Le bois est déjà en route. Remonte un peu.',
    },
  },
  'exode:14': {
    title: 'En toute une nuit.',
    answerVerses: [21],
    showAt: 21,
    clue: 'Cherche le vent.',
    near: {
      16: "L'ordre est donné. La mer n'a pas encore bougé.",
      20: 'Tout près. Lis la suite.',
      22: 'Le peuple passe déjà. Remonte un peu.',
      27: 'Ici, la mer se referme. Remonte un peu.',
    },
  },
  'exode:20': {
    title: "Par le rappel d'une libération.",
    answerVerses: [2],
    showAt: 2,
    clue: 'Cherche ce qui vient avant le premier ordre.',
    near: { 1: 'Presque. Lis la suite.', 3: "C'est le premier ordre. Regarde juste avant." },
  },
  'josue:6': {
    title: 'Treize.',
    answerVerses: [3, 4, 14, 15],
    showAt: 4,
    clue: 'Compte un tour par jour, puis regarde le septième jour.',
    near: { 16: "C'est le septième tour de ce jour-là. Et les jours d'avant ?" },
  },
  '1samuel:17': {
    title: 'Celle de son adversaire.',
    answerVerses: [51],
    showAt: 51,
    clue: 'Cherche ce qui se passe juste après la chute.',
    near: {
      39: "Il retire l'équipement qu'on lui a prêté. Avance.",
      45: "Une épée est nommée ici. Retiens à qui elle est.",
      49: 'Tout près. Lis la suite.',
      50: "Il n'a pas d'épée en main. Alors, laquelle ? Lis la suite.",
    },
  },
  'psaumes:23': {
    title: 'Dans la vallée.',
    answerVerses: [4],
    showAt: 4,
    clue: 'Cherche le premier « tu ».',
    near: {
      2: 'Ici, il dit encore « il ». Continue.',
      3: 'Ici, il dit encore « il ». Lis la suite.',
      5: 'Il lui parle toujours. Mais où a-t-il commencé ?',
    },
  },
  'matthieu:7': {
    title: 'Les deux.',
    answerVerses: [25, 27],
    showAt: 27,
    clue: "Cherche la pluie. Elle tombe plus d'une fois.",
    near: {
      24: 'La première maison est construite. Que lui arrive-t-il ?',
      26: 'La seconde maison est construite. Que lui arrive-t-il ?',
    },
  },
  'matthieu:11': {
    title: "S'il faut attendre quelqu'un d'autre.",
    answerVerses: [3],
    showAt: 3,
    clue: 'Cherche une question, au début du chapitre.',
    near: {
      2: "Il envoie quelqu'un. Pour demander quoi ? Lis la suite.",
      4: "C'est déjà la réponse. Remonte un peu.",
    },
  },
  'jean:20': {
    title: 'Pour le jardinier.',
    answerVerses: [15],
    showAt: 15,
    clue: "Cherche ce qu'elle croit, juste avant d'entendre son nom.",
    near: {
      12: 'Ce sont des anges. Avance un peu.',
      14: 'Elle le voit sans le reconnaître. Lis la suite.',
      16: 'Elle vient de le reconnaître. Remonte un peu.',
    },
  },
  'actes:9': {
    title: 'Le texte ne parle pas de monture.',
    answerVerses: [4],
    showAt: 4,
    clue: "Cherche la chute, puis ce que le texte n'en dit pas.",
    near: { 3: 'La lumière arrive. Lis la suite.', 8: 'Il se relève. Remonte un peu.' },
    trap: true,
  },
  'romains:10': {
    title: 'Entendre.',
    answerVerses: [14, 17],
    showAt: 17,
    clue: "Cherche une suite de questions, et lis-la à l'envers.",
    near: {
      9: 'Croire est bien là. Cherche plutôt une suite de questions.',
      13: 'Tout près. Lis la suite.',
      15: 'Tu es dans la suite de questions. Remonte un peu.',
    },
  },
  'romains:14': {
    title: "Ce qu'on mange et les jours qu'on observe.",
    answerVerses: [2, 3, 5, 6],
    showAt: 6,
    clue: "Cherche ce qu'il y a dans les assiettes.",
    near: { 1: 'Il y a bien un désaccord. Sur quoi ? Lis la suite.' },
  },
  'hebreux:11': {
    title: "Non, ils l'ont vu de loin.",
    answerVerses: [13, 39],
    showAt: 13,
    clue: "Cherche ce qui est dit de tous, et pas d'un seul.",
    near: { 1: 'Les exemples viennent ensuite. Continue.', 12: 'Tout près. Lis la suite.', 40: 'Un verset trop loin.' },
  },
  'jacques:1': {
    title: "À quelqu'un qui oublie son visage.",
    answerVerses: [23, 24],
    showAt: 24,
    clue: "Cherche un objet que l'on a chez soi.",
    near: {
      6: 'Cette image-là est pour celui qui doute. Continue.',
      22: "L'idée est là. Et l'image ? Lis la suite.",
      25: "C'est l'inverse : celui qui pratique. Remonte un peu.",
    },
  },
  'apocalypse:21': {
    title: 'La ville descend du ciel.',
    answerVerses: [2, 3, 10],
    showAt: 3,
    clue: 'Cherche un verbe de mouvement.',
    near: { 1: 'Le décor est posé. Lis la suite.' },
  },
};
