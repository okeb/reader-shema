import type { BookScenes, Source } from '.';

/**
 * Livre de Jonas (spec 53). Rédigé avec une IA, ancres vérifiées dans les trois versions par
 * `scripts/check-chapter-scenes.ts` : à relire par une personne. Règles : les lieux cardés sont
 * nommés par le texte (Joppé, Tarsis, Ninive) ; la mer reste une scène, sans nom de lieu ; Tarsis,
 * discutée de tous temps, a une page pour elle-même, sans carte ; au chapitre 2, la versification
 * diffère : la LSG compte le grand poisson en 1:17, si bien que son psaume commence au 2:2 et que
 * son 2:10 est narratif (segments scindés par version `lsg: null`) ; la parole divine est attribuée à YHWH (BYM) / L'Éternel,
 * même quand le texte dit Elohîm (4:9).
 */
export const JONAS: BookScenes = {
  1: {
    places: [['joppa', 3], ['tarsis', 3]],
    scenes: [['La tempête sur la mer', 4], ['Le fond du navire', 5]],
    speech: [
      { v: 2, by: ['yhwh'] },
      { v: 6, by: ['chef-marins'], at: { bym: ["quoi, tu t'es endormi"], lsg: ['Pourquoi dors-tu ?'], darby: ['Que fais-tu, dormeur'] } },
      { v: 7, by: ['mariniers'], at: { bym: ['Venez', 'malheur.'], lsg: ['Venez', 'malheur.'], darby: ['Venez', 'arrive.'] } },
      { v: 8, by: ['mariniers'], at: { bym: ['Dis-nous'], lsg: ['Dis-nous'], darby: ['Déclare-nous'] } },
      { v: 9, by: ['jonas'], at: { bym: ['Je suis hébreu'], lsg: ['Je suis Hébreu'], darby: ['Je suis Hébreu'] } },
      { v: 10, by: ['mariniers'], at: { bym: ['Pourquoi as-tu fait', 'cela ?'], lsg: ['Pourquoi as-tu fait', 'cela ?'], darby: ["Qu'est-ce que tu as fait ?", 'fait ?'] } },
      { v: 11, by: ['mariniers'], at: { bym: ['Que te ferons-nous', 'envers nous ?'], lsg: ['Que te ferons-nous', 'envers nous ?'], darby: ['Que te ferons-nous', 'pour nous ?'] } },
      { v: 12, by: ['jonas'], at: { bym: ['Prenez-moi'], lsg: ['Prenez-moi'], darby: ['Prenez-moi'] } },
      { v: 14, by: ['mariniers'], at: { bym: ['Oh YHWH'], lsg: ['O Éternel'], darby: ['Ah, Éternel'] } },
    ],
  },
  2: {
    places: [],
    scenes: [['Dans le ventre du poisson', 1]],
    speech: [
      // La versification diffère : la LSG compte le poisson au 1:17, son psaume commence au 2:2 et
      // son 2:10 est narratif. Les segments sont scindés par version avec des `null` ailleurs.
      { v: 2, by: ['jonas'], at: { lsg: ['Dans ma détresse'], bym: null, darby: null } },
      { v: 3, by: ['jonas'], at: { bym: ["j'ai fait appel à YHWH"], darby: ["J'ai crié à l'Éternel"], lsg: null } },
      { v: [4, 9], by: ['jonas'] },
      { v: 10, by: ['jonas'], at: { lsg: null } },
    ],
  },
  3: {
    places: [['nineve', 3]],
    scenes: [['Une journée de marche dans la ville', 4]],
    speech: [
      { v: 2, by: ['yhwh'] },
      { v: 4, by: ['jonas'], at: { bym: ['Encore 40 jours', 'renversée !'], lsg: ['Encore quarante jours', 'détruite !'], darby: ['Encore 40 jours', 'renversée.'] } },
      { v: 7, by: ['roi-ninive'], at: { bym: ['Que les humains'], lsg: ['Que les hommes et les bêtes'], darby: ['Que les hommes, et les bêtes'] } },
      { v: [8, 9], by: ['roi-ninive'] },
    ],
  },
  4: {
    places: [],
    scenes: [["À l'orient de la ville", 5], ['Sous le ricin', 6]],
    speech: [
      { v: 2, by: ['jonas'], at: { bym: ['Oh ! Je te prie'], lsg: ['Ah ! Éternel'], darby: ['Éternel, je te prie'] } },
      { v: 3, by: ['jonas'] },
      { v: 4, by: ['yhwh'], at: { bym: ['Fais-tu bien', 'te fâcher ?'], lsg: ["Fais-tu bien de t'irriter ?", "t'irriter ?"], darby: ["Fais-tu bien de t'irriter ?", "t'irriter ?"] } },
      { v: 9, by: ['yhwh'], at: { bym: ['Fais-tu bien', 'ricin ?'], lsg: ["Fais-tu bien de t'irriter à cause du ricin ?", 'ricin ?'], darby: ["Fais-tu bien de t'irriter à cause du kikajon ?", 'kikajon ?'] } },
      { v: 9, by: ['jonas'], at: { bym: ['Je fais bien de me fâcher'], lsg: ["Je fais bien de m'irriter"], darby: ["Je fais bien de m'irriter"] } },
      { v: 10, by: ['yhwh'], at: { bym: ['Toi, tu as pitié'], lsg: ['Tu as pitié du ricin'], darby: ['Tu as pitié du kikajon'] } },
      { v: 11, by: ['yhwh'] },
    ],
  },
};

/** Sources : renvois internes et liens (spec 53). */
export const SOURCES: readonly Source[] = [
  { label: '2 Rois 14:25 — le prophète Jonas', ref: { bookId: '2rois', chapter: 14, verse: 25 }, note: "L'autre livre qui le nomme : Yonah, fils d'Amittaï, venait de Gath-Hepher, en Galilée." },
  { label: 'Matthieu 12:40 — le signe de Jonas', ref: { bookId: 'matthieu', chapter: 12, verse: 40 }, note: "« Comme Jonas fut trois jours… » : le Mashiah cite le livre." },
  { label: 'Luc 11:32 — Ninive au jugement', ref: { bookId: 'luc', chapter: 11, verse: 32 }, note: 'Les hommes de Ninive se repentirent à la prédication de Jonas.' },
  { label: 'Ninive — Wikipédia', href: 'https://fr.wikipedia.org/wiki/Ninive', note: 'La capitale assyrienne, ses palais et le site de Mossoul.' },
  { label: 'Livre de Jonas — Wikipédia', href: 'https://fr.wikipedia.org/wiki/Livre_de_Jonas', note: 'La place du livre et ses lectures.' },
];
