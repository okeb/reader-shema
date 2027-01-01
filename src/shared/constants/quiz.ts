import { FIND_QUESTIONS, type FindData } from "./quiz-find";
import { USUAL_TEXTS } from "./quiz-usual";

export type QuizChoice = { id: string; text: string };

export type QuizType = "single" | "multiple" | "order";

export interface Quiz {
  id: string;
  bookId: string;
  chapter: number;
  prompt: string;
  type: QuizType;
  choices: QuizChoice[];
  /** Réponse correcte : id du choix pour "single", tableau d'ids pour "multiple", tableau d'ids dans l'ordre pour "order". */
  answer: string | string[];
  explanation: string;
  verseRef: { bookId: string; chapter: number; verse: string };
  /** Icône Iconify affichée sur la carte (ex. "fluent-emoji:green-apple"). */
  icon?: string;
}

/**
 * Une question par chapitre au plus (la carte n'affiche que la première). Chacune doit apprendre
 * quelque chose : une idée reçue que le texte corrige, un mot hébreu ou grec, ou un détail que l'on
 * survole. La réponse se vérifie dans `verseRef`, avec les mots et les noms propres de la BYM.
 */
const QUIZZES: Quiz[] = [
  {
    id: "genese:2",
    bookId: "genese",
    chapter: 2,
    type: "single",
    prompt: "Quel était le fruit défendu ?",
    choices: [
      { id: "a", text: "Une pomme" },
      { id: "b", text: "Une figue" },
      { id: "c", text: "Le texte ne le dit pas" },
    ],
    answer: "c",
    explanation:
      "Pas de pomme : seulement « l'arbre de la connaissance de ce qui est bon ou mauvais ».\n\nLa pomme vient sans doute en partie du latin : mālum veut dire pomme, et malum veut dire mal.",
    verseRef: { bookId: "genese", chapter: 2, verse: "16-17" },
    icon: "fluent-emoji:green-apple",
  },
  {
    id: "genese:3",
    bookId: "genese",
    chapter: 3,
    type: "single",
    prompt: "Où est l'homme pendant que le serpent parle à la femme ?",
    choices: [
      { id: "a", text: "Il est avec elle" },
      { id: "b", text: "Il travaille plus loin dans le jardin" },
      { id: "c", text: "Le texte ne le dit pas" },
    ],
    answer: "a",
    explanation:
      "Le verset 6 le glisse en passant : elle donne du fruit « à son homme qui était avec elle ». On l'imagine souvent absent. Le texte le montre présent, et silencieux.",
    verseRef: { bookId: "genese", chapter: 3, verse: "6" },
    icon: "fluent-emoji:snake",
  },
  {
    id: "genese:4",
    bookId: "genese",
    chapter: 4,
    type: "single",
    prompt: "Que fait YHWH avant que Qayin tue Abel ?",
    choices: [
      { id: "a", text: "Il se tait" },
      { id: "b", text: "Il l'avertit" },
      { id: "c", text: "Il prévient Abel" },
    ],
    answer: "b",
    explanation:
      "YHWH lui parle directement : le péché est « couché à la porte », mais « toi, domine sur lui ». Avant le meurtre, il y a donc un avertissement, et un choix possible.",
    verseRef: { bookId: "genese", chapter: 4, verse: "6-7" },
    icon: "fluent-emoji:ram",
  },
  {
    id: "genese:12",
    bookId: "genese",
    chapter: 12,
    type: "single",
    prompt: "Quel âge a Abram quand il quitte Charan ?",
    choices: [
      { id: "a", text: "25 ans" },
      { id: "b", text: "50 ans" },
      { id: "c", text: "75 ans" },
    ],
    answer: "c",
    explanation:
      "La BYM garde la tournure de l'hébreu : « fils de 5 ans et 70 ans ». Le grand départ de sa vie commence à un âge où l'on pense plutôt à s'arrêter.",
    verseRef: { bookId: "genese", chapter: 12, verse: "4" },
    icon: "fluent-emoji:camel",
  },
  {
    id: "genese:22",
    bookId: "genese",
    chapter: 22,
    type: "single",
    prompt: "Qui porte le bois jusqu'au lieu du sacrifice ?",
    choices: [
      { id: "a", text: "Yitzhak" },
      { id: "b", text: "L'âne" },
      { id: "c", text: "Abraham" },
    ],
    answer: "a",
    explanation:
      "L'âne reste en bas avec les serviteurs (v. 5) et Abraham met le bois sur son fils. Yitzhak est donc assez fort pour monter chargé : ce n'est plus le tout petit enfant que l'on dessine souvent.",
    verseRef: { bookId: "genese", chapter: 22, verse: "5-6" },
    icon: "fluent-emoji:wood",
  },
  {
    id: "exode:3",
    bookId: "exode",
    chapter: 3,
    type: "single",
    prompt: "« Je suis celui qui suis » : comment la BYM traduit-elle cette réponse d'Elohîm ?",
    choices: [
      { id: "a", text: "Je suis l'Éternel" },
      { id: "b", text: "Je deviendrai qui je deviendrai" },
      { id: "c", text: "J'étais avant toi" },
    ],
    answer: "b",
    explanation:
      "La forme hébraïque, ehyeh, peut se rendre par « je suis » ou par « je serai, je deviendrai ». La première dit une présence, la seconde y ajoute un avenir. Compare les versions sur ce verset.",
    verseRef: { bookId: "exode", chapter: 3, verse: "14" },
    icon: "fluent-emoji:fire",
  },
  {
    id: "exode:14",
    bookId: "exode",
    chapter: 14,
    type: "single",
    prompt: "En combien de temps la mer s'ouvre-t-elle ?",
    choices: [
      { id: "a", text: "En toute une nuit" },
      { id: "b", text: "En un instant, au geste de Moshé" },
      { id: "c", text: "En trois jours" },
    ],
    answer: "a",
    explanation:
      "Au cinéma, tout va très vite. Ici, YHWH fait reculer la mer « toute la nuit par un puissant vent d'orient ». Le peuple attend dans le noir, au bruit du vent.",
    verseRef: { bookId: "exode", chapter: 14, verse: "21" },
    icon: "fluent-emoji:water-wave",
  },
  {
    id: "exode:20",
    bookId: "exode",
    chapter: 20,
    type: "single",
    prompt: "Par quoi commencent les dix paroles ?",
    choices: [
      { id: "a", text: "Par le rappel d'une libération" },
      { id: "b", text: "Par un ordre à ne pas enfreindre" },
      { id: "c", text: "Par une menace contre l'Égypte" },
    ],
    answer: "a",
    explanation:
      "Avant le premier « tu n'auras pas », il y a : « C'est moi YHWH ton Elohîm, qui t'ai fait sortir de la terre d'Égypte ». La liberté est donnée d'abord, les paroles viennent ensuite.",
    verseRef: { bookId: "exode", chapter: 20, verse: "2-3" },
    icon: "fluent-emoji:scroll",
  },
  {
    id: "josue:6",
    bookId: "josue",
    chapter: 6,
    type: "single",
    prompt: "Combien de tours de Jéricho le peuple fait-il en tout ?",
    choices: [
      { id: "a", text: "7" },
      { id: "b", text: "13" },
      { id: "c", text: "49" },
    ],
    answer: "b",
    explanation:
      "Un tour par jour pendant six jours, puis sept le septième : treize. Et sans un mot : « Il ne sortira pas une parole de votre bouche » (v. 10). Imagine la scène vue des remparts.",
    verseRef: { bookId: "josue", chapter: 6, verse: "3-4" },
    icon: "fluent-emoji:postal-horn",
  },
  {
    id: "1samuel:17",
    bookId: "1samuel",
    chapter: 17,
    type: "single",
    prompt: "Avec quelle épée David coupe-t-il la tête du Philistin ?",
    choices: [
      { id: "a", text: "Celle que Shaoul lui a prêtée" },
      { id: "b", text: "Celle du Philistin" },
      { id: "c", text: "La sienne, gardée dans son sac" },
    ],
    answer: "b",
    explanation:
      "David a retiré l'équipement de Shaoul (v. 39) et « n'avait pas d'épée en sa main » (v. 50). Il prend donc celle de son adversaire, vaincu avec sa propre arme.",
    verseRef: { bookId: "1samuel", chapter: 17, verse: "50-51" },
    icon: "fluent-emoji:dagger",
  },
  {
    id: "psaumes:1",
    bookId: "psaumes",
    chapter: 1,
    type: "single",
    prompt: "Par quoi commence le portrait de l'homme heureux ?",
    choices: [
      { id: "a", text: "Par ce qu'il ne fait pas" },
      { id: "b", text: "Par ce qu'il possède déjà" },
      { id: "c", text: "Par ce qu'il médite" },
    ],
    answer: "a",
    explanation:
      "Trois refus ouvrent le psaume : il ne marche pas, ne s'arrête pas, ne s'assied pas. Les verbes ralentissent, comme quelqu'un qui s'installe peu à peu. La méditation arrive au verset 2.",
    verseRef: { bookId: "psaumes", chapter: 1, verse: "1-2" },
    icon: "fluent-emoji:deciduous-tree",
  },
  {
    id: "psaumes:23",
    bookId: "psaumes",
    chapter: 23,
    type: "single",
    prompt: "À quel moment David cesse-t-il de parler d'Elohîm pour lui parler ?",
    choices: [
      { id: "a", text: "Dans les pâturages" },
      { id: "b", text: "Près des eaux de repos" },
      { id: "c", text: "Dans la vallée de l'ombre de la mort" },
    ],
    answer: "c",
    explanation:
      "Aux versets 1 à 3, David dit « il » : il me dirige, il me conduit. Dans la vallée, il passe au « tu » : « car tu es avec moi ». C'est au plus sombre que le psaume devient une prière.",
    verseRef: { bookId: "psaumes", chapter: 23, verse: "3-4" },
    icon: "fluent-emoji:ewe",
  },
  {
    id: "matthieu:5",
    bookId: "matthieu",
    chapter: 5,
    type: "single",
    prompt: "« Sel de la Terre, lumière du monde » : que dit Yéhoshoua exactement ?",
    choices: [
      { id: "a", text: "Devenez-le" },
      { id: "b", text: "Méritez-le" },
      { id: "c", text: "Vous l'êtes" },
    ],
    answer: "c",
    explanation:
      "Ce n'est pas un objectif à atteindre : « Vous, vous êtes le sel », « Vous, vous êtes la lumière ». L'invitation vient après : ne pas cacher ce que l'on est déjà.",
    verseRef: { bookId: "matthieu", chapter: 5, verse: "13-14" },
    icon: "fluent-emoji:salt",
  },
  {
    id: "matthieu:7",
    bookId: "matthieu",
    chapter: 7,
    type: "single",
    prompt: "Laquelle des deux maisons subit la tempête ?",
    choices: [
      { id: "a", text: "Celle sur le sable" },
      { id: "b", text: "Celle sur le rocher" },
      { id: "c", text: "Les deux" },
    ],
    answer: "c",
    explanation:
      "Compare les versets 25 et 27 : la même pluie, les mêmes fleuves, les mêmes vents. Le rocher n'évite pas la tempête. Il change ce qui reste debout après elle.",
    verseRef: { bookId: "matthieu", chapter: 7, verse: "25-27" },
    icon: "fluent-emoji:cloud-with-lightning-and-rain",
  },
  {
    id: "matthieu:11",
    bookId: "matthieu",
    chapter: 11,
    type: "single",
    prompt: "Que fait demander Yohanan le baptiseur depuis sa prison ?",
    choices: [
      { id: "a", text: "Qu'on vienne le délivrer de sa prison" },
      { id: "b", text: "S'il faut attendre quelqu'un d'autre" },
      { id: "c", text: "Des nouvelles de ses disciples" },
    ],
    answer: "b",
    explanation:
      "« Toi, tu es le Venant, ou que nous attendions un autre ? » Quelques versets plus loin, Yéhoshoua dit de lui qu'aucun n'est plus grand parmi ceux qui sont nés de femmes (v. 11). Sa question ne l'a pas diminué.",
    verseRef: { bookId: "matthieu", chapter: 11, verse: "2-3" },
    icon: "fluent-emoji:locked",
  },
  {
    id: "luc:15",
    bookId: "luc",
    chapter: 15,
    type: "single",
    prompt: "Quelle phrase préparée le fils ne prononce-t-il finalement pas ?",
    choices: [
      { id: "a", text: "« Traite-moi comme l'un de tes employés »" },
      { id: "b", text: "« J'ai péché contre le ciel »" },
      { id: "c", text: "« Je ne suis plus digne d'être appelé ton fils »" },
    ],
    answer: "a",
    explanation:
      "Compare son discours préparé (v. 18-19) avec ce qu'il dit (v. 21) : la demande d'être un employé a disparu. Le père enchaîne aussitôt avec la robe, l'anneau et les sandales. Il le reçoit en fils.",
    verseRef: { bookId: "luc", chapter: 15, verse: "18-22" },
    icon: "fluent-emoji:ring",
  },
  {
    id: "jean:3",
    bookId: "jean",
    chapter: 3,
    type: "single",
    prompt: "En grec, quel autre sens a le mot traduit par « Esprit » ?",
    choices: [
      { id: "a", text: "Feu" },
      { id: "b", text: "Vent" },
      { id: "c", text: "Eau" },
    ],
    answer: "b",
    explanation:
      "Le grec pneuma veut dire à la fois « vent », « souffle » et « esprit ». Au verset 8, c'est le même mot au début et à la fin : Yéhoshoua joue sur les deux sens. Ouvre « Hébreu/Grec » sur ce verset pour le voir.",
    verseRef: { bookId: "jean", chapter: 3, verse: "8" },
    icon: "fluent-emoji:wind-face",
  },
  {
    id: "jean:20",
    bookId: "jean",
    chapter: 20,
    type: "single",
    prompt: "Pour qui Myriam prend-elle Yéhoshoua devant le tombeau ?",
    choices: [
      { id: "a", text: "Un messager venu du ciel" },
      { id: "b", text: "Le jardinier" },
      { id: "c", text: "Un soldat de garde" },
    ],
    answer: "b",
    explanation:
      "Elle le voit, elle l'entend, et ne le reconnaît pas. Tout bascule au verset 16, quand il dit simplement son nom : « Myriam ! »",
    verseRef: { bookId: "jean", chapter: 20, verse: "15-16" },
    icon: "fluent-emoji:seedling",
  },
  {
    id: "actes:9",
    bookId: "actes",
    chapter: 9,
    type: "single",
    prompt: "De quoi Shaoul tombe-t-il sur la route de Damas ?",
    choices: [
      { id: "a", text: "De son cheval, aveuglé par la lumière" },
      { id: "b", text: "De son char" },
      { id: "c", text: "Le texte ne parle pas de monture" },
    ],
    answer: "c",
    explanation:
      "Le cheval vient des peintres, pas du récit. Le texte dit seulement qu'il est « tombé par terre ». Ensuite, celui qui venait arrêter les autres se laisse conduire par la main (v. 8).",
    verseRef: { bookId: "actes", chapter: 9, verse: "4-8" },
    icon: "fluent-emoji:horse",
  },
  {
    id: "romains:8",
    bookId: "romains",
    chapter: 8,
    type: "single",
    prompt: "Qui gémit ou soupire dans ce chapitre ?",
    choices: [
      { id: "a", text: "La création seulement" },
      { id: "b", text: "Les croyants seulement" },
      { id: "c", text: "La création, les croyants et l'Esprit" },
    ],
    answer: "c",
    explanation:
      "La création gémit (v. 22), nous soupirons (v. 23), et l'Esprit intercède par des soupirs (v. 26). « Toutes choses concourent au bien », au verset 28, se lit peu après : ce n'est pas la phrase de quelqu'un qui ignore la douleur.",
    verseRef: { bookId: "romains", chapter: 8, verse: "22-28" },
    icon: "fluent-emoji:leaf-fluttering-in-wind",
  },
  {
    id: "romains:10",
    bookId: "romains",
    chapter: 10,
    type: "single",
    prompt: "Dans la chaîne décrite par Paulos, qu'est-ce qui vient juste avant croire ?",
    choices: [
      { id: "a", text: "Entendre" },
      { id: "b", text: "Comprendre" },
      { id: "c", text: "Voir" },
    ],
    answer: "a",
    explanation:
      "Lis le verset 14 à l'envers : quelqu'un prêche, on entend, on croit, on invoque. Le verset 17 le résume : « la foi est issue de ce qu'on entend ».",
    verseRef: { bookId: "romains", chapter: 10, verse: "14-17" },
    icon: "fluent-emoji:ear",
  },
  {
    id: "romains:12",
    bookId: "romains",
    chapter: 12,
    type: "single",
    prompt: "« Soyez transformés » : quel mot français vient du verbe grec utilisé ici ?",
    choices: [
      { id: "a", text: "Métamorphose" },
      { id: "b", text: "Symphonie" },
      { id: "c", text: "Réforme" },
    ],
    answer: "a",
    explanation:
      "Le verbe est metamorphoō. Paulos l'oppose à « se conformer » : non pas prendre la forme de l'époque, mais changer de forme, à partir de la pensée. Une chenille plutôt qu'un costume.",
    verseRef: { bookId: "romains", chapter: 12, verse: "2" },
    icon: "fluent-emoji:butterfly",
  },
  {
    id: "romains:14",
    bookId: "romains",
    chapter: 14,
    type: "single",
    prompt: "Quel désaccord Paulos cherche-t-il à apaiser ?",
    choices: [
      { id: "a", text: "La façon de partager l'argent de la collecte" },
      { id: "b", text: "Le choix d'un responsable" },
      { id: "c", text: "Ce qu'on mange et les jours qu'on observe" },
    ],
    answer: "c",
    explanation:
      "Les uns mangent de tout, d'autres seulement des légumes ; les uns distinguent des jours, d'autres non. Quand le verset 17 dit que le Royaume « n'est ni aliment ni boisson », il répond à une vraie dispute de table.",
    verseRef: { bookId: "romains", chapter: 14, verse: "2-5" },
    icon: "fluent-emoji:leafy-green",
  },
  {
    id: "1corinthiens:13",
    bookId: "1corinthiens",
    chapter: 13,
    type: "single",
    prompt: "Comment Paulos décrit-il l'amour aux versets 4 à 7 ?",
    choices: [
      { id: "a", text: "Par ce qu'il ressent pour les autres" },
      { id: "b", text: "Par ce qu'il fait et ne fait pas" },
      { id: "c", text: "Par ce qu'il reçoit" },
    ],
    answer: "b",
    explanation:
      "Aucune émotion à éprouver : il patiente, ne se vante pas, ne tient pas compte du mal, supporte. En grec, ce sont tous des verbes. On peut relire la liste en y mettant son propre prénom.",
    verseRef: { bookId: "1corinthiens", chapter: 13, verse: "4-7" },
    icon: "fluent-emoji:red-heart",
  },
  {
    id: "hebreux:11",
    bookId: "hebreux",
    chapter: 11,
    type: "single",
    prompt: "Ces exemples de foi ont-ils reçu ce qui leur était promis ?",
    choices: [
      { id: "a", text: "Non, ils l'ont vu de loin" },
      { id: "b", text: "Oui, tous" },
      { id: "c", text: "Seulement Abraham" },
    ],
    answer: "a",
    explanation:
      "Le chapitre le dit deux fois (v. 13 et 39) : ils sont morts sans l'avoir obtenu. Leur foi n'est pas racontée comme une recette qui marche, mais comme un regard porté plus loin que leur vie.",
    verseRef: { bookId: "hebreux", chapter: 11, verse: "13" },
    icon: "fluent-emoji:telescope",
  },
  {
    id: "jacques:1",
    bookId: "jacques",
    chapter: 1,
    type: "single",
    prompt: "À qui ressemble celui qui écoute la parole sans la pratiquer ?",
    choices: [
      { id: "a", text: "À quelqu'un qui bâtit sa maison sur le sable, sans fondation" },
      { id: "b", text: "À quelqu'un qui sème sans jamais récolter" },
      { id: "c", text: "À quelqu'un qui oublie son visage en quittant le miroir" },
    ],
    answer: "c",
    explanation:
      "L'image est presque drôle : il s'observe, s'en va et oublie « immédiatement » comment il était. La parole sert ici de miroir. Le sable, lui, est dans Matthieu 7.",
    verseRef: { bookId: "jacques", chapter: 1, verse: "23-24" },
    icon: "fluent-emoji:mirror",
  },
  {
    id: "apocalypse:21",
    bookId: "apocalypse",
    chapter: 21,
    type: "single",
    prompt: "Dans quel sens se fait la rencontre finale ?",
    choices: [
      { id: "a", text: "Les humains montent rejoindre le ciel" },
      { id: "b", text: "La ville descend du ciel" },
      { id: "c", text: "Chacun reste à sa place" },
    ],
    answer: "b",
    explanation:
      "On parle souvent de « monter au ciel ». Ici, la nouvelle Yeroushalaim descend, et Elohîm « dressera sa tente » avec les humains. Le mouvement va vers eux.",
    verseRef: { bookId: "apocalypse", chapter: 21, verse: "2-3" },
    icon: "fluent-emoji:cityscape",
  },
];

/** Espaces insécables avant « ? ! : ; » et dans les guillemets : aucun signe seul en début de ligne. */
const nbsp = (text: string) => text.replace(/« /g, "«\u00a0").replace(/ ([»?!:;])/g, "\u00a0$1");

/** Question avec les noms et les mots de la version lue : ceux de `quiz.ts` en BYM, usuels ailleurs. */
function inVersion(quiz: Quiz, versionId?: string): Quiz {
  const q = !versionId || versionId === "bym" ? quiz : { ...quiz, ...USUAL_TEXTS[quiz.id] };
  return {
    ...q,
    prompt: nbsp(q.prompt),
    explanation: nbsp(q.explanation),
    choices: q.choices.map((c) => ({ ...c, text: nbsp(c.text) })),
  };
}

export function getQuizzes(bookId: string, chapter: number, versionId?: string): Quiz[] {
  return QUIZZES.filter((q) => q.bookId === bookId && q.chapter === chapter).map((q) => inVersion(q, versionId));
}

/** Données « à repérer » d'une question (spec 54), ou `null` si elle reste une question au choix. */
export function getFindData(quizId: string): FindData | null {
  return FIND_QUESTIONS[quizId] ?? null;
}
