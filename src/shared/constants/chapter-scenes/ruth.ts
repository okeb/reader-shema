import type { BookScenes, Source } from '.';

/**
 * Livre de Ruth (spec 53). Rédigé avec une IA, ancres vérifiées dans les trois versions par
 * `scripts/check-chapter-scenes.ts` : à relire par une personne. Règles : les lieux cardés sont
 * nommés par le texte (Moab, Bethléhem) ; les paroles rapportées à l'intérieur d'une parole
 * gardent le locuteur extérieur ; devant Boaz le matin du chapitre 4, la même bénédiction est
 * portée par les deux groupes (les anciens et le peuple).
 */
export const RUTH: BookScenes = {
  1: {
    places: [['moab', 2], ['bethleem', 19]],
    scenes: [['La route du retour', 7]],
    speech: [
      { v: 8, by: ['noemi'], at: { bym: ['Allez'], lsg: ['Allez'], darby: ['Allez'] } },
      { v: 9, by: ['noemi'], at: { bym: ['YHWH vous', 'son homme !'], lsg: ["Que l'Éternel vous fasse", "d'un mari !"], darby: ["L'Éternel vous donne", 'son mari !'] } },
      { v: 10, by: ['orpa', 'ruth'], at: { bym: ['Nous retournerons'], lsg: ['Non, nous irons'], darby: ['nous retournerons'] } },
      { v: 11, by: ['noemi'], at: { bym: ['Retournez'], lsg: ['Retournez'], darby: ['Retournez'] } },
      { v: [12, 13], by: ['noemi'] },
      { v: 15, by: ['noemi'], at: { bym: ['Voici'], lsg: ['Voici'], darby: ['Voici'] } },
      { v: 16, by: ['ruth'], at: { bym: ['Ne me prie'], lsg: ['Ne me presse'], darby: ['Ne me prie'] } },
      { v: 17, by: ['ruth'] },
      { v: 19, by: ['femmes'], at: { bym: ['Est-ce bien là Naomi'], lsg: ['Est-ce là Naomi'], darby: ['Est-ce là Naomi'] } },
      { v: 20, by: ['noemi'], at: { bym: ["Ne m'appel"], lsg: ["Ne m'appel"], darby: ["Ne m'appel"] } },
      { v: 21, by: ['noemi'] },
    ],
  },
  2: {
    places: [['bethleem', 4]],
    scenes: [['Le champ de Boaz', 3]],
    speech: [
      { v: 2, by: ['ruth'], at: { bym: ["S'il te plaît", 'grâce.'], lsg: ['Laisse-moi', 'grâce.'], darby: ['Je te prie', 'grâce.'] } },
      { v: 2, by: ['noemi'], at: { bym: ['Va, ma fille'], lsg: ['Va, ma fille'], darby: ['Va, ma fille'] } },
      { v: 4, by: ['booz'], at: { bym: ['Que YHWH soit avec vous', 'avec vous !'], lsg: ["Que l'Éternel soit avec", 'avec vous !'], darby: ["L'Éternel soit avec vous", 'avec vous !'] } },
      { v: 4, by: ['moissonneurs'], at: { bym: ['Que YHWH te bénisse'], lsg: ["Que l'Éternel te bénisse"], darby: ["L'Éternel te bénisse"] } },
      { v: 5, by: ['booz'], at: { bym: ['À qui est cette'], lsg: ['A qui est cette'], darby: ['À qui est cette'] } },
      { v: 6, by: ['surveillant'], at: { bym: ["C'est une jeune femme"], lsg: ["C'est une jeune femme"], darby: ["C'est la jeune Moabite"] } },
      { v: 7, by: ['surveillant'] },
      { v: 8, by: ['booz'], at: { bym: ['Écoute, ma fille'], lsg: ['Ecoute, ma fille'], darby: ['ne va pas glaner'] } },
      { v: 9, by: ['booz'] },
      { v: 10, by: ['ruth'], at: { bym: ['Comment ai-je trouvé grâce'], lsg: ['Comment ai-je trouvé grâce'], darby: ['Pourquoi ai-je trouvé grâce'] } },
      { v: 11, by: ['booz'], at: { bym: ["On m'a raconté"], lsg: ["On m'a rapporté"], darby: ['Tout ce que tu as fait'] } },
      { v: 12, by: ['booz'] },
      { v: 13, by: ['ruth'], at: { bym: ['Mon seigneur'], lsg: ['Oh ! que je trouve'], darby: ['Mon seigneur'] } },
      { v: 14, by: ['booz'], at: { bym: ['Approche-toi ici', 'dans le vinaigre.'], lsg: ['Approche, mange', 'dans le vinaigre.'], darby: ['Approche-toi ici', 'dans le vinaigre.'] } },
      { v: 15, by: ['booz'], at: { bym: ['Elle glanera même'], lsg: ["Qu'elle glane aussi"], darby: ["Qu'elle glane même"] } },
      { v: 16, by: ['booz'] },
      { v: 19, by: ['noemi'], at: { bym: ['Où as-tu glané', "t'a reconnue !"], lsg: ['Où as-tu glané', "intéressé à toi !"], darby: ['Où as-tu glané', "t'a reconnue !"] } },
      { v: 19, by: ['ruth'], at: { bym: ["L'homme chez qui j'ai travaillé"], lsg: ["L'homme chez qui j'ai travaillé"], darby: ["chez qui j'ai travaillé"] } },
      { v: 20, by: ['noemi'] },
      { v: 21, by: ['ruth'], at: { bym: ["Il m'a même dit"], lsg: ["Il m'a dit aussi"], darby: ["Même il m'a dit"] } },
      { v: 22, by: ['noemi'], at: { bym: ['Ma fille, il est bon'], lsg: ['Il est bon, ma fille'], darby: ['Il est bon, ma fille'] } },
    ],
  },
  3: {
    places: [],
    scenes: [["L'aire, la nuit", 6]],
    speech: [
      { v: 1, by: ['noemi'], at: { bym: ['Ma fille'], lsg: ['Ma fille'], darby: ['Ma fille'] } },
      { v: [2, 4], by: ['noemi'] },
      { v: 5, by: ['ruth'], at: { bym: ['Je ferai tout'], lsg: ['Je ferai tout'], darby: ['Tout ce que tu as'] } },
      { v: 9, by: ['booz'], at: { bym: ['Qui es-tu ?', 'Qui es-tu ?'], lsg: ['Qui es-tu ?', 'Qui es-tu ?'], darby: ['Qui es-tu ?', 'Qui es-tu ?'] } },
      { v: 9, by: ['ruth'], at: { bym: ['Je suis Routh'], lsg: ['Je suis Ruth'], darby: ['Je suis Ruth'] } },
      { v: 10, by: ['booz'], at: { bym: ['Ma fille, que YHWH'], lsg: ["Sois bénie de l'Éternel"], darby: ['Bénie sois-tu'] } },
      { v: [11, 13], by: ['booz'] },
      { v: 14, by: ['booz'], at: { bym: ["Qu'on ne sache pas"], lsg: ["Qu'on ne sache pas"], darby: ["Qu'on ne sache pas"] } },
      { v: 15, by: ['booz'], at: { bym: ['Donne-moi le manteau', 'tiens-le.'], lsg: ['Donne le manteau', 'tiens-le.'], darby: ['Donne le manteau', 'tiens-le.'] } },
      { v: 16, by: ['noemi'], at: { bym: ['Qui es-tu, ma fille ?', 'Qui es-tu, ma fille ?'], lsg: ['Est-ce toi, ma fille ?', 'Est-ce toi, ma fille ?'], darby: ['Qui es-tu, ma fille ?', 'Qui es-tu, ma fille ?'] } },
      { v: 17, by: ['ruth'], at: { bym: ["Il m'a donné ces"], lsg: ["Il m'a donné ces"], darby: ["Il m'a donné ces"] } },
      { v: 18, by: ['noemi'], at: { bym: ['Reste, ma fille'], lsg: ['Sois tranquille, ma fille'], darby: ['Demeure, ma fille'] } },
    ],
  },
  4: {
    places: [['bethleem', 11]],
    scenes: [['La porte de la ville', 1]],
    speech: [
      { v: 1, by: ['booz'], at: { bym: ['Toi un tel', 'assieds-toi ici.'], lsg: ['Approche, reste ici', 'toi un tel.'], darby: ['Toi, un tel', 'assieds-toi ici.'] } },
      { v: 2, by: ['booz'], at: { bym: ['Asseyez-vous ici', 'ici.'], lsg: ['Asseyez-vous ici', 'ici.'], darby: ['Asseyez-vous ici', 'ici.'] } },
      { v: 3, by: ['booz'], at: { bym: ['Naomi, qui est revenue'], lsg: ['Naomi, revenue du pays'], darby: ['Naomi, qui est revenue'] } },
      { v: 4, by: ['booz'], at: { bym: ['Et moi, je me suis dit', 'après toi.'], lsg: ["J'ai cru devoir", 'après toi.'], darby: ['Et moi, je me suis dit', 'après toi.'] } },
      { v: 4, by: ['racheteur'], at: { bym: ["C'est moi qui rachèterai"], lsg: ['je rachèterai'], darby: ['Je rachèterai.'] } },
      { v: 5, by: ['booz'] },
      { v: 6, by: ['racheteur'] },
      { v: 8, by: ['racheteur'], at: { bym: ['Achète toi-même', '!'], lsg: ['Acquiers pour ton compte', '!'], darby: ['Achète pour toi', ';'] } },
      { v: 9, by: ['booz'], at: { bym: ["Vous êtes aujourd'hui témoins"], lsg: ["Vous êtes témoins aujourd'hui"], darby: ["Vous êtes aujourd'hui témoins"] } },
      { v: 10, by: ['booz'] },
      { v: 11, by: ['anciens', 'peuple'], at: { bym: ['Nous en sommes témoins'], lsg: ['Nous en sommes témoins'], darby: ['témoins.'] } },
      { v: 12, by: ['anciens', 'peuple'] },
      { v: 14, by: ['femmes'], at: { bym: ['Béni soit YHWH'], lsg: ["Béni soit l'Éternel"], darby: ["Béni soit l'Éternel"] } },
      { v: 15, by: ['femmes'] },
      { v: 17, by: ['voisines'], at: { bym: ['Un fils est né à Naomi', 'Naomi !'], lsg: ['Un fils est né à Naomi', 'Naomi !'], darby: ['Un fils est né à Naomi', 'Naomi !'] } },
    ],
  },
};

/** Sources : renvois internes et liens (spec 53). */
export const SOURCES: readonly Source[] = [
  { label: 'Genèse 19:37 — le nom de Moab', ref: { bookId: 'genese', chapter: 19, verse: 37 }, note: 'Le pays porte le nom du fils aîné de Loth.' },
  { label: 'Deutéronome 25:5 — la loi du rachat du frère', ref: { bookId: 'deuteronome', chapter: 25, verse: 5 }, note: 'Le cadre appliqué au chapitre 4 : relever le nom du défunt.' },
  { label: 'Matthieu 1:5 — Ruth dans la généalogie', ref: { bookId: 'matthieu', chapter: 1, verse: 5 }, note: '« Boaz engendra Obed, à partir de Routh » : la Moabite entre dans la lignée du Mashiah.' },
  { label: 'Livre de Ruth — Wikipédia', href: 'https://fr.wikipedia.org/wiki/Livre_de_Ruth', note: 'La place du livre, ses datations et sa langue.' },
  { label: 'Moab — Wikipédia', href: 'https://fr.wikipedia.org/wiki/Moab', note: "Le plateau à l'est de la mer Morte, ses sites et son histoire." },
];
