import type { QuizChoice } from './quiz';

/**
 * Textes des questions avec les noms usuels (Isaac, Paul), pour la Segond et la Darby. Les textes de
 * `quiz.ts` emploient les noms et les mots de la BYM. Une citation n'apparaît ici que si elle est
 * identique dans les deux versions ; sinon, le verset est raconté sans guillemets.
 */
export interface UsualTexts {
  prompt?: string;
  choices?: QuizChoice[];
  explanation?: string;
}

export const USUAL_TEXTS: Record<string, UsualTexts> = {
  'genese:2': {
    explanation:
      "Pas de pomme : seulement « l'arbre de la connaissance du bien et du mal ».\n\nLa pomme vient sans doute en partie du latin : mālum veut dire pomme, et malum veut dire mal.",
  },
  'genese:3': {
    explanation:
      "Le verset 6 le glisse en passant : l'homme est là, avec elle, quand elle lui donne du fruit. On l'imagine souvent absent. Le texte le montre présent, et silencieux.",
  },
  'genese:4': {
    prompt: 'Que fait Dieu avant que Caïn tue Abel ?',
    explanation:
      "Dieu lui parle directement : le péché est à la porte, et c'est à lui de le dominer. Avant le meurtre, il y a donc un avertissement, et un choix possible.",
  },
  'genese:12': {
    explanation: "Le grand départ de sa vie commence à un âge où l'on pense plutôt à s'arrêter.",
  },
  'genese:22': {
    choices: [
      { id: 'a', text: 'Isaac' },
      { id: 'b', text: "L'âne" },
      { id: 'c', text: 'Abraham' },
    ],
    explanation:
      "L'âne reste en bas avec les serviteurs (v. 5) et Abraham met le bois sur son fils. Isaac est donc assez fort pour monter chargé : ce n'est plus le tout petit enfant que l'on dessine souvent.",
  },
  'exode:3': {
    prompt: '« Je suis celui qui suis » : comment la BYM traduit-elle cette réponse de Dieu ?',
  },
  'exode:14': {
    choices: [
      { id: 'a', text: 'En toute une nuit' },
      { id: 'b', text: 'En un instant, au geste de Moïse' },
      { id: 'c', text: 'En trois jours' },
    ],
    explanation:
      "Au cinéma, tout va très vite. Ici, Dieu fait reculer la mer toute la nuit, par un vent d'orient. Le peuple attend dans le noir, au bruit du vent.",
  },
  'exode:20': {
    explanation:
      "Avant le premier ordre, il y a un rappel : c'est Dieu qui a fait sortir le peuple d'Égypte, de la maison de servitude. La liberté est donnée d'abord, les paroles viennent ensuite.",
  },
  'josue:6': {
    explanation:
      'Un tour par jour pendant six jours, puis sept le septième : treize. Et sans un mot : le peuple doit se taire (v. 10). Imagine la scène vue des remparts.',
  },
  '1samuel:17': {
    choices: [
      { id: 'a', text: 'Celle que Saül lui a prêtée' },
      { id: 'b', text: 'Celle du Philistin' },
      { id: 'c', text: 'La sienne, gardée dans son sac' },
    ],
    explanation:
      "David a retiré l'équipement de Saül (v. 39) et il n'a pas d'épée en main (v. 50). Il prend donc celle de son adversaire, vaincu avec sa propre arme.",
  },
  'psaumes:23': { prompt: 'À quel moment David cesse-t-il de parler de Dieu pour lui parler ?' },
  'matthieu:5': {
    prompt: '« Sel de la terre, lumière du monde » : que dit Jésus exactement ?',
    explanation:
      "Ce n'est pas un objectif à atteindre : « Vous êtes le sel », « Vous êtes la lumière ». L'invitation vient après : ne pas cacher ce que l'on est déjà.",
  },
  'matthieu:7': {
    explanation:
      "Compare les versets 25 et 27 : la même pluie, les mêmes torrents, les mêmes vents. Le roc n'évite pas la tempête. Il change ce qui reste debout après elle.",
  },
  'matthieu:11': {
    prompt: 'Que fait demander Jean-Baptiste depuis sa prison ?',
    explanation:
      "Il fait demander à Jésus s'il est bien celui qui doit venir. Quelques versets plus loin, Jésus dit de lui qu'aucun n'est plus grand parmi ceux qui sont nés de femmes (v. 11). Sa question ne l'a pas diminué.",
  },
  'luc:15': {
    choices: [
      { id: 'a', text: "« Traite-moi comme l'un de tes mercenaires »" },
      { id: 'b', text: "« J'ai péché contre le ciel »" },
      { id: 'c', text: "« Je ne suis plus digne d'être appelé ton fils »" },
    ],
    explanation:
      "Compare son discours préparé (v. 18-19) avec ce qu'il dit (v. 21) : la demande d'être un mercenaire, c'est-à-dire un ouvrier payé, a disparu. Le père enchaîne aussitôt avec la robe, l'anneau et les sandales. Il le reçoit en fils.",
  },
  'jean:3': {
    explanation:
      "Le grec pneuma veut dire à la fois « vent », « souffle » et « esprit ». Au verset 8, c'est le même mot au début et à la fin : Jésus joue sur les deux sens. Ouvre « Grec » sur ce verset pour le voir.",
  },
  'jean:20': {
    prompt: 'Pour qui Marie prend-elle Jésus devant le tombeau ?',
    explanation:
      "Elle le voit, elle l'entend, et ne le reconnaît pas. Tout bascule au verset 16, quand il dit simplement son nom : « Marie ».",
  },
  'actes:9': {
    prompt: 'De quoi Saul tombe-t-il sur la route de Damas ?',
    explanation:
      "Le cheval vient des peintres, pas du récit. Le texte dit seulement qu'il tombe par terre. Ensuite, celui qui venait arrêter les autres se laisse conduire par la main (v. 8).",
  },
  'romains:8': {
    explanation:
      "La création soupire (v. 22), nous soupirons (v. 23), et l'Esprit intercède par des soupirs (v. 26). Que tout concoure au bien, comme le dit le verset 28, se lit peu après : ce n'est pas la phrase de quelqu'un qui ignore la douleur.",
  },
  'romains:10': {
    prompt: "Dans la chaîne décrite par Paul, qu'est-ce qui vient juste avant croire ?",
    explanation:
      "Lis le verset 14 à l'envers : quelqu'un prêche, on entend, on croit, on invoque. Le verset 17 le résume : la foi vient de ce qu'on entend.",
  },
  'romains:12': {
    explanation:
      "Le verbe est metamorphoō. Paul l'oppose à « se conformer » : non pas prendre la forme de l'époque, mais changer de forme, à partir de la pensée. Une chenille plutôt qu'un costume.",
  },
  'romains:14': {
    prompt: 'Quel désaccord Paul cherche-t-il à apaiser ?',
    explanation:
      "Les uns mangent de tout, d'autres seulement des légumes ; les uns distinguent des jours, d'autres non. Quand le verset 17 dit que le royaume de Dieu n'est pas une affaire de manger et de boire, il répond à une vraie dispute de table.",
  },
  '1corinthiens:13': { prompt: "Comment Paul décrit-il l'amour aux versets 4 à 7 ?" },
  'jacques:1': {
    explanation:
      "L'image est presque drôle : il se regarde, s'en va et oublie aussitôt comment il était. La parole sert ici de miroir. Le sable, lui, est dans Matthieu 7.",
  },
  'apocalypse:21': {
    explanation:
      "On parle souvent de « monter au ciel ». Ici, la nouvelle Jérusalem descend, et Dieu vient habiter avec les humains. Le mouvement va vers eux.",
  },
};
