import type { BookScenes, Source } from '.';

/**
 * Livre d'Aggée (spec 53) : pilote du déploiement au-delà de Marc (2 chapitres). Rédigé avec une
 * IA, ancres vérifiées dans les trois versions par `scripts/check-chapter-scenes.ts` : à relire
 * par une personne. Règles : ici YHWH est le locuteur explicité (« déclaration de YHWH ») et le
 * nom de Chaggay n'est cité que pour la question posée aux prêtres (2:13) ; les paroles du peuple
 * que YHWH cite sont mises à part ; aucune tranchée quand le texte ne dit pas qui parle.
 * Cartes de lieu : en exception documentée (cf. spec 53, §8) — le lieu de l'action est certain
 * même non nommé, tout le livre est prononcé au temple, à Yeroushalaim.
 */
export const AGGEE: BookScenes = {
  1: {
    // Exception documentée (2027-01, avec Oliver) : le texte ne nomme aucune ville, mais tout le
    // livre se déroule à Yeroushalaim, sur le site du temple (520 av. J.-C., deuxième année de
    // Darius Iᵉʳ, ~16 ans après le retour d'exil) : les oracles sont tous liés à son chantier.
    // La carte est liée à 1:4, « cette maison est en ruine ».
    places: [['jerusalem', 4]],
    scenes: [['Le chantier du temple', 14]],
    speech: [
      // La parole de YHWH par la main de Chaggay : YHWH répond au découragement du peuple.
      { v: 2, by: ['yhwh'], at: { bym: ['Ainsi parle', 'disant :'], lsg: ['Ainsi parle', 'armées :'], darby: ['Ainsi parle', 'disant :'] } },
      // Les paroles que YHWH cite : « Ce peuple dit : Le temps n'est pas encore venu… »
      { v: 2, by: ['peuple'], at: { bym: ["Le temps n'est"], lsg: ["Le temps n'est"], darby: ["Le temps n'est"] } },
      { v: 4, by: ['yhwh'], at: { bym: ['Est-il temps'], lsg: ['Est-ce le temps'], darby: ['Est-ce le temps'] } },
      { v: [5, 11], by: ['yhwh'] },
      { v: 13, by: ['yhwh'], at: { bym: ['Je suis avec vous'], lsg: ['Je suis avec vous'], darby: ['Je suis avec vous'] } },
    ],
  },
  2: {
    // Même exception documentée que le chapitre 1 : carte à 2:3, la « maison » réexaminée
    // dans sa première gloire. Égypte n'est qu'une référence passée (2:5), pas un lieu de l'action.
    places: [['jerusalem', 3]],
    scenes: [['Le temple : les fondements posés', 18]],
    speech: [
      // L'ordre donné au prophète fait partie de la parole de YHWH (comme 2:11 et 2:21).
      { v: 2, by: ['yhwh'] },
      { v: [3, 9], by: ['yhwh'] },
      { v: 11, by: ['yhwh'] },
      // Le jugement, puis la réponse des prêtres.
      { v: 12, by: ['yhwh'], at: { bym: ['Si un homme', 'sanctifié ?'], lsg: ["Si quelqu'un", 'sanctifiées ?'], darby: ['Si un homme', 'sanctifié ?'] } },
      { v: 12, by: ['pretres'], at: { bym: ['Non !'], lsg: ['Non !'], darby: ['Non.'] } },
      // La question des prêtres : le seul endroit où le texte nomme Chaggay.
      { v: 13, by: ['aggee'], at: { bym: ['Si celui', 'impures ?'], lsg: ["Si quelqu'un", 'souillées ?'], darby: ['Si un homme', 'impure ?'] } },
      { v: 13, by: ['pretres'], at: { bym: ['Elles seront impures'], lsg: ['Elles seront souillées'], darby: ['Elle est impure'] } },
      { v: 14, by: ['yhwh'], at: { bym: ['Tel est ce peuple'], lsg: ['Tel est ce peuple'], darby: ['Ainsi est ce peuple'] } },
      { v: [15, 19], by: ['yhwh'] },
      { v: 21, by: ['yhwh'] },
      { v: [22, 23], by: ['yhwh'] },
    ],
  },
};

/** Sources (spec 53) : renvois internes et liens, pour vérifier et aller plus loin. */
export const SOURCES: readonly Source[] = [
  {
    label: 'Aggée 1:1 — « la seconde année du roi Darius »',
    ref: { bookId: 'aggee', chapter: 1, verse: 1 },
    note: "La datation de tout le livre se lit dans le texte : 520 avant notre ère, deuxième année du règne de Darius Ier.",
  },
  {
    label: "Esdras 4:24 — les travaux s'arrêtent jusqu'à Darius",
    ref: { bookId: 'esdras', chapter: 4, verse: 24 },
    note: "Pourquoi le chantier du temple est resté interrompu, près de seize ans après le retour d'exil autorisé par Cyrus (Esdras 1).",
  },
  {
    label: 'Esdras 5:1 — Aggée et Zacharie provoquent la reprise',
    ref: { bookId: 'esdras', chapter: 5, verse: 1 },
    note: "L'autre livre raconte ce que celui-ci annonce : la reprise des travaux sous Darius Ier.",
  },
  {
    label: 'Zacharie 1:1 — la suite, la même année',
    ref: { bookId: 'zacharie', chapter: 1, verse: 1 },
    note: 'Le huitième mois de la deuxième année de Darius, deux mois après les oracles du sixième mois (Aggée 1:1).',
  },
  {
    label: 'Darius Ier — Wikipédia',
    href: 'https://fr.wikipedia.org/wiki/Darius_Ier',
    note: "Vérifier ce roi perse (règne vers 522-486) : l'article raconte aussi son ordre de poursuivre les travaux du temple.",
  },
  {
    label: 'Le Second Temple — Wikipédia',
    href: 'https://fr.wikipedia.org/wiki/Second_temple_de_J%C3%A9rusalem',
    note: 'De la reconstruction sous Zorobabel (Aggée) à la destruction de 70.',
  },
];
